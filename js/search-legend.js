// Search Legend Navigation - copied and adapted from map-legend.js
let searchLegendNav, searchLegendWrapper, searchSection;
let searchTimeline = null;
let isSearchAnimating = false;

const SEARCH_TOP_DOCK_OFFSET = 150;
const SEARCH_BOTTOM_DOCK_OFFSET = 60;
const SEARCH_BOTTOM_DOCK_TRIGGER = 300;

function getSearchContainerWidth() {
  const screenWidth = window.innerWidth;
  // Mobile: full width minus padding, Desktop: max 600px
  if (screenWidth <= 768) {
    return Math.min(screenWidth - 32, 600) + 'px'; // 32px for padding
  }
  return '600px';
}

// New function to determine border radius based on screen width
function getSearchBorderRadius(isExpanded = false) {
  const screenWidth = window.innerWidth;
  if (screenWidth <= 770) {
    return isExpanded ? '1.5rem' : '10rem'; // More rectangular for mobile when expanded
  }
  return isExpanded ? '5rem' : '10rem'; // Pill shape for desktop
}

// Add this function to prevent size changes during interactions
function preventSizeChanges() {
  const searchBox = document.querySelector(
    '.search-legend-wrapper .search-box'
  );
  const filterDropdowns = document.querySelectorAll(
    '.search-legend-wrapper .filter-dropdown'
  );
  const wrapper = document.querySelector('.search-legend-wrapper');

  if (wrapper) {
    // Use our responsive function instead of current dimensions
    const targetWidth = getSearchContainerWidth();
    wrapper.style.width = targetWidth;
    wrapper.style.maxWidth = `calc(100vw - 32px)`;
    wrapper.style.height = 'auto';

    // Make sure the appropriate border radius is applied
    wrapper.style.borderRadius = getSearchBorderRadius(true);
  }

  // Prevent transforms on interactive elements
  if (searchBox) {
    searchBox.style.transform = 'none';
    searchBox.style.transformOrigin = 'center';
  }

  filterDropdowns.forEach((dropdown) => {
    dropdown.style.transform = 'none';
    dropdown.style.transformOrigin = 'center';

    const select = dropdown.querySelector('.filter-select');
    if (select) {
      select.style.transform = 'none';
    }
  });
}

function initSearchLegend() {
  searchLegendNav = document.querySelector('.search-legend-navigation');
  searchLegendWrapper = document.querySelector('.search-legend-wrapper');
  searchSection = document.querySelector('.properties-hero');
  const container = document.querySelector('.search-legend-container');

  console.log('Initializing search legend...', {
    searchLegendNav,
    searchLegendWrapper,
    searchSection,
    container,
  });

  if (
    !searchLegendNav ||
    !searchLegendWrapper ||
    !searchSection ||
    !container
  ) {
    console.error('Missing required elements for search legend');
    return;
  }

  // Set initial states
  searchLegendNav.style.opacity = '0';
  searchLegendNav.classList.remove('visible');

  // IMMEDIATELY lock container height to prevent hero size changes
  const containerHeight = container.offsetHeight;
  container.style.height = `${containerHeight}px`;
  container.style.minHeight = `${containerHeight}px`;
  console.log(`Immediately locked container height to ${containerHeight}px`);
  // Set up GSAP initial states
  gsap.set(searchLegendWrapper, {
    width: '40px',
    height: '40px',
    borderRadius: getSearchBorderRadius(false), // Use function instead of hardcoded value
    scale: 0,
    opacity: 0,
  });

  // Check if page is loaded from cache - skip animation if so
  const isFromCache = window.IS_FROM_CACHE || false;
  if (isFromCache) {
    console.log('Skipping search legend animation - page loaded from cache');
    // Make search legend visible immediately without animation
    const targetWidth = getSearchContainerWidth();
    // Set final state immediately
    searchLegendNav.style.opacity = '1';
    searchLegendNav.classList.add('visible');
    searchLegendNav.classList.add('animation-complete');

    // Set final CSS variables to match animation end state
    searchLegendNav.style.setProperty('--tab-bg-opacity', '0');
    searchLegendNav.style.setProperty('--tab-glow-opacity', '0');
    searchLegendNav.style.setProperty('--tab-glow-spread', '0px');
    searchLegendNav.style.setProperty(
      '--tab-glow-color',
      'rgba(226, 64, 122, 0.8)'
    );

    // Remove gradient active class to ensure clean final state
    searchLegendWrapper.classList.remove('gradient-active');

    // Set wrapper to final size with dynamic border radius
    gsap.set(searchLegendWrapper, {
      width: targetWidth,
      height: 'auto',
      borderRadius: getSearchBorderRadius(true), // Use function for expanded state
      scale: 1,
      opacity: 1,
    });

    // Make search content visible
    gsap.set('.search-legend-wrapper .filters-and-search', {
      opacity: 1,
    });
    // Set final position
    setSearchTopPosition();
    preventSizeChanges();
  } else {
    // Trigger animation immediately on page load for fresh loads
    console.log('Starting search animation...');
    animateSearchEnter();
  }

  // Create simple scroll listener for sticky behavior - no ScrollTrigger needed
  window.addEventListener(
    'scroll',
    () => {
      if (searchLegendNav && searchLegendNav.classList.contains('visible')) {
        updateSearchPosition();
      }
    },
    { passive: true }
  );

  // Add window resize handler to update width and border radius responsively
  window.addEventListener('resize', () => {
    if (searchLegendWrapper && !isSearchAnimating) {
      const newWidth = getSearchContainerWidth();
      // Update border radius on resize when animation is complete
      if (searchLegendNav.classList.contains('animation-complete')) {
        gsap.set(searchLegendWrapper, {
          width: newWidth,
          borderRadius: getSearchBorderRadius(true),
        });
      }
    }
  });
}

function updateSearchPosition() {
  const containerRect = document
    .querySelector('.search-legend-container')
    .getBoundingClientRect();
  const heroRect = document
    .querySelector('.properties-hero')
    .getBoundingClientRect();

  // Calculate where the legend should naturally be positioned
  const naturalTop = containerRect.top;

  // If the natural position would be above our fixed position (58px below header)
  if (naturalTop < 32) {
    // Check if we're still within the hero section bounds
    if (heroRect.bottom > 110) {
      // Buffer adjusted for new fixed position
      setSearchFixedPosition();
    } else {
      // Hero is completely scrolled past, hide or position differently if needed
      setSearchFixedPosition();
    }
  } else {
    // Natural position is visible, use normal flow
    setSearchTopPosition();
  }
}

function setSearchFixedPosition() {
  searchLegendNav.classList.add('fixed');
  searchLegendNav.classList.remove('absolute');
  // Position closer to the header (3rem = 48px + reduced padding)
  searchLegendNav.style.position = 'fixed';
  searchLegendNav.style.top = '58px'; // Header height (48px) + 10px padding (reduced from 20px)
  searchLegendNav.style.bottom = 'auto';
  searchLegendNav.style.left = '50%';
  searchLegendNav.style.transform = 'translateX(-50%)';
  searchLegendNav.style.width = '100%';
}

function setSearchTopPosition() {
  // When at top, use normal document flow (relative positioning)
  searchLegendNav.classList.remove('fixed');
  searchLegendNav.classList.remove('absolute');
  searchLegendNav.style.position = 'relative';
  searchLegendNav.style.top = 'auto';
  searchLegendNav.style.bottom = 'auto';
  searchLegendNav.style.left = 'auto';
  searchLegendNav.style.transform = 'none';
  searchLegendNav.style.width = 'auto';
}

function setSearchBottomPosition() {
  searchLegendNav.classList.remove('fixed');
  searchLegendNav.classList.add('absolute');
  searchLegendNav.style.top = 'auto';
  searchLegendNav.style.bottom = '20px';
  searchLegendNav.style.left = '50%';
  searchLegendNav.style.transform = 'translateX(-50%)';
}

function animateSearchEnter() {
  if (!searchLegendNav || !searchLegendWrapper) {
    console.error('Missing elements for search animation');
    return;
  }

  console.log('Animating search enter...');
  if (searchTimeline) searchTimeline.kill();
  isSearchAnimating = true;

  // Get responsive values
  const targetWidth = getSearchContainerWidth();
  const targetBorderRadius = getSearchBorderRadius(true);

  // Add animating class
  searchLegendWrapper.classList.add('animating');
  // 1. First set the display property and position
  searchLegendNav.style.opacity = '1';
  searchLegendNav.classList.add('visible');
  setSearchTopPosition();

  // 2. Reset CSS variables to initial state
  searchLegendWrapper.classList.remove('gradient-active');

  // Force a browser reflow between display change and setting variables
  void searchLegendWrapper.offsetWidth;

  // 3. Set the CSS variables directly on the wrapper and navigation elements
  searchLegendNav.style.setProperty('--tab-bg-opacity', '1');
  searchLegendNav.style.setProperty('--tab-glow-opacity', '0.8');
  searchLegendNav.style.setProperty('--tab-glow-spread', '25px');
  searchLegendNav.style.setProperty(
    '--tab-glow-color',
    'rgba(226, 64, 122, 0.8)'
  );

  // 4. Force another browser reflow before starting animation
  void searchLegendNav.offsetWidth;

  // Match accordion.css timing exactly but increase by 50%
  const expansionDuration = 0.6;
  const gradientFadeDuration = expansionDuration * 0.75;
  const glowFadeDuration = gradientFadeDuration * 0.5;
  searchTimeline = gsap
    .timeline({
      onComplete: () => {
        isSearchAnimating = false;
        console.log('Search animation complete');

        // First add the completion class
        searchLegendWrapper.classList.remove('animating');
        searchLegendWrapper.classList.add('animation-complete');

        // Small delay to ensure styles are applied before locking dimensions
        setTimeout(() => {
          // Lock dimensions to prevent size changes and ensure hero stays stable
          preventSizeChanges();

          // Re-lock container height to ensure no size changes
          const container = document.querySelector('.search-legend-container');
          if (container) {
            const containerHeight = container.offsetHeight;
            container.style.height = `${containerHeight}px`;
            container.style.minHeight = `${containerHeight}px`;
          }

          updateSearchPosition();
        }, 50); // Small delay of 50ms
      },
    })
    .to(searchLegendWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
      onStart: () => {
        searchLegendWrapper.classList.add('gradient-active');
        console.log('Animation started');
      },
    })
    .to({}, { duration: 0.15 })
    .to(
      searchLegendWrapper,
      {
        width: targetWidth, // Use responsive width
        height: 'auto',
        borderRadius: targetBorderRadius, // Use responsive border radius
        duration: expansionDuration,
        ease: 'power2.inOut',
      },
      'expand'
    )
    .to(
      searchLegendNav,
      {
        '--tab-glow-opacity': 0,
        '--tab-glow-spread': '0px',
        duration: glowFadeDuration,
        ease: 'power2.out',
      },
      'expand'
    )
    .to(
      searchLegendNav,
      {
        '--tab-bg-opacity': 0,
        duration: gradientFadeDuration,
        ease: 'power2.out',
      },
      'expand'
    )
    .addLabel('containerExpanded', '-=0.2');

  // Animate in the search elements
  searchTimeline.to(
    '.search-legend-wrapper .filters-and-search',
    {
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out',
    },
    'containerExpanded'
  );
}

function animateSearchExit() {
  if (!searchLegendNav || !searchLegendWrapper) return;

  if (searchTimeline) searchTimeline.kill();
  isSearchAnimating = true;

  searchTimeline = gsap
    .timeline({
      onComplete: () => {
        searchLegendNav.style.display = 'none';
        searchLegendNav.classList.remove('visible');
        isSearchAnimating = false;
      },
    })
    .to(searchLegendWrapper, {
      scale: 0,
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
    });
}

// Initialize on DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, checking for GSAP...');

  if (typeof gsap === 'undefined') {
    console.warn('GSAP is required for search legend animations');
    return;
  }

  // Register ScrollTrigger plugin
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    console.log('ScrollTrigger registered');
  }

  console.log('Initializing search legend...');
  setTimeout(initSearchLegend, 100); // Minimal delay just for DOM readiness
});

// Search Legend Navigation - copied and adapted from map-legend.js
let searchLegendNav, searchLegendWrapper, searchSection;
let searchTimeline = null;
let searchBottomTimeline = null; // Add timeline for bottom slide animations
let isSearchAnimating = false;
let isBottomSlideActive = false; // Track bottom slide state
let lastViewportHeight = window.innerHeight; // Track viewport height changes
let scrollThrottleTimeout = null; // Add scroll throttling
let lastScrollY = window.scrollY; // Track scroll position

const SEARCH_TOP_DOCK_OFFSET = 150;
const SEARCH_BOTTOM_DOCK_OFFSET = 60;
const SEARCH_BOTTOM_DOCK_TRIGGER = 300;

function getSearchContainerWidth() {
  const screenWidth = window.innerWidth;
  // Mobile: full width minus padding, Desktop: max 600px (reduced from 650px to match CSS)
  if (screenWidth <= 768) {
    return Math.min(screenWidth - 32, 600) + 'px'; // 32px for padding, max 600px
  }
  return '600px'; // Reduced from 650px to match CSS max-width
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
  // Set up GSAP initial states
  gsap.set(searchLegendWrapper, {
    width: '40px',
    height: '40px',
    borderRadius: getSearchBorderRadius(false), // Use function instead of hardcoded value
    scale: 0,
    opacity: 0,
  });

  // Check if page is loaded from cache - skip animation if so
  // Wait a bit to ensure cache state is properly set
  setTimeout(() => {
    const isFromCache = window.IS_FROM_CACHE || false;
    if (isFromCache) {
      // Make search legend visible immediately without animation (cache hit)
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
      // Trigger animation immediately on page load for fresh loads (cache miss)
      animateSearchEnter();
    }
  }, 50); // Small delay to ensure cache state is set

  // Create throttled scroll listener for better performance
  window.addEventListener(
    'scroll',
    () => {
      if (searchLegendNav && searchLegendNav.classList.contains('visible')) {
        if (scrollThrottleTimeout) return; // Skip if already scheduled

        scrollThrottleTimeout = setTimeout(() => {
          // Additional safety check before updating position
          if (
            document.querySelector('.search-legend-container') &&
            document.querySelector('.properties-hero')
          ) {
            updateSearchPosition();
          }
          scrollThrottleTimeout = null;
        }, 16); // ~60fps throttling
      }
    },
    { passive: true }
  );

  // Add window resize handler to update width and border radius responsively
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      const currentViewportHeight = window.innerHeight;
      const isViewportHeightChange =
        Math.abs(currentViewportHeight - lastViewportHeight) > 50;

      if (searchLegendWrapper && !isSearchAnimating) {
        const newWidth = getSearchContainerWidth();
        const newBorderRadius = getSearchBorderRadius(true);

        // Update dimensions immediately if animation is complete
        if (searchLegendNav.classList.contains('visible')) {
          gsap.set(searchLegendWrapper, {
            width: newWidth,
            borderRadius: newBorderRadius,
          });

          // Update maxWidth for mobile constraint
          searchLegendWrapper.style.maxWidth = `calc(100vw - 32px)`;
        }

        // Only reset bottom slide state for actual resize, not viewport height changes
        if (isBottomSlideActive && !isViewportHeightChange) {
          if (searchBottomTimeline) searchBottomTimeline.kill();
          isBottomSlideActive = false;
          searchLegendNav.classList.remove('bottom-slide');
          updateSearchPosition(); // Recalculate position
        }
      }

      // Update viewport height tracking
      lastViewportHeight = currentViewportHeight;
    }, 150); // Debounce resize events
  });
}

function updateSearchPosition() {
  // Add safety check to ensure elements exist
  const container = document.querySelector('.search-legend-container');
  const hero = document.querySelector('.properties-hero');

  if (
    !container ||
    !hero ||
    !searchLegendNav ||
    !searchLegendNav.classList.contains('visible')
  ) {
    return; // Exit early if elements don't exist or legend isn't visible
  }

  const containerRect = container.getBoundingClientRect();
  const heroRect = hero.getBoundingClientRect();

  const screenWidth = window.innerWidth;
  const currentViewportHeight = window.innerHeight;
  const currentScrollY = window.scrollY;
  const isMobile = screenWidth <= 770;

  // TEMPORARILY DISABLE MOBILE POSITIONING - just return early for mobile
  if (isMobile) {
    return; // Skip all mobile positioning logic
  }

  // Detect viewport height changes (likely address bar show/hide)
  const isViewportHeightChange =
    Math.abs(currentViewportHeight - lastViewportHeight) > 50;
  const scrollDelta = Math.abs(currentScrollY - lastScrollY);

  if (isViewportHeightChange && scrollDelta < 10) {
    lastViewportHeight = currentViewportHeight;
    // Don't trigger position changes during viewport transitions with minimal scroll
    return;
  }

  lastScrollY = currentScrollY;

  // Calculate where the legend should naturally be positioned
  const naturalTop = containerRect.top;

  // COMMENTED OUT MOBILE LOGIC - keeping for later re-enable
  /*
  if (isMobile) {
    // Simplified mobile behavior - focus on the container position only
    if (naturalTop < -150) {
      // Legend has been scrolled well past
      if (!isBottomSlideActive && !isSearchAnimating) {
        slideSearchFromBottom();
      }
    } else if (naturalTop > -50) {
      // Back to natural position area
      if (isBottomSlideActive && !isSearchAnimating) {
        slideSearchToTop();
      } else if (!isBottomSlideActive) {
        setSearchTopPosition();
      }
    }
    // In between -150 and -50, maintain current state to prevent jumping
  } else {
  */
  // Desktop behavior: existing fixed positioning
  if (naturalTop < 33) {
    if (heroRect.bottom > 110) {
      setSearchFixedPosition();
    } else {
      setSearchFixedPosition();
    }
  } else {
    setSearchTopPosition();
  }
  // }
}

function slideSearchFromBottom() {
  if (isBottomSlideActive || isSearchAnimating) return;

  isBottomSlideActive = true;
  isSearchAnimating = true;

  // Kill any existing bottom timeline
  if (searchBottomTimeline) searchBottomTimeline.kill();

  // Set initial bottom position
  searchLegendNav.classList.remove('fixed');
  searchLegendNav.classList.add('bottom-slide');

  // Create reversible timeline
  searchBottomTimeline = gsap.timeline({
    onComplete: () => {
      isSearchAnimating = false;
    },
  });

  // Set initial state and animate slide up with more stable positioning
  searchBottomTimeline
    .set(searchLegendNav, {
      position: 'fixed',
      bottom: '-120px',
      left: '1rem',
      right: '1rem',
      top: 'auto',
      transform: 'none',
      opacity: 1,
      willChange: 'bottom', // Optimize for animation
    })
    .to(searchLegendNav, {
      bottom: '4px', // Use fixed pixel value for stability
      duration: 0.3,
      ease: 'power2.out',
      onComplete: () => {
        // Remove will-change after animation
        searchLegendNav.style.willChange = 'auto';
      },
    });
}

function slideSearchToTop() {
  if (!isBottomSlideActive || isSearchAnimating) return;

  isSearchAnimating = true;

  // Reverse the timeline smoothly
  if (searchBottomTimeline) {
    searchBottomTimeline.reverse();
    searchBottomTimeline.eventCallback('onReverseComplete', () => {
      isBottomSlideActive = false;
      isSearchAnimating = false;
      searchLegendNav.classList.remove('bottom-slide');

      // Smoothly transition to top position
      gsap.to(searchLegendNav, {
        duration: 0.3,
        ease: 'power2.out',
        onStart: () => {
          setSearchTopPosition();
        },
        onComplete: () => {
          // Ensure clean final state
          searchLegendNav.style.opacity = '1';
        },
      });
    });
  } else {
    // Fallback if timeline doesn't exist
    gsap.to(searchLegendNav, {
      bottom: '-120px',
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        isBottomSlideActive = false;
        isSearchAnimating = false;
        searchLegendNav.classList.remove('bottom-slide');
        setSearchTopPosition();
      },
    });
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
  // When at top, use normal document flow with smooth transition
  searchLegendNav.classList.remove('fixed', 'bottom-slide');

  // Smooth transition to relative positioning
  gsap.to(searchLegendNav, {
    duration: 0.2,
    ease: 'power1.out',
    onStart: () => {
      searchLegendNav.style.position = 'relative';
      searchLegendNav.style.top = 'auto';
      searchLegendNav.style.bottom = 'auto';
      searchLegendNav.style.left = 'auto';
      searchLegendNav.style.right = 'auto';
      searchLegendNav.style.transform = 'none';
      searchLegendNav.style.width = 'auto';
    },
  });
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
  if (typeof gsap === 'undefined') {
    console.warn('GSAP is required for search legend animations');
    return;
  }

  // Register ScrollTrigger plugin
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  setTimeout(initSearchLegend, 100); // Minimal delay just for DOM readiness
});

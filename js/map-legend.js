let mapLegendNav,
  mapLegendWrapper,
  mapLegendButtons,
  mapLegendIndicator,
  mapSection;
let legendTimeline = null;
let isAnimating = false;
let scrollTrigger = null;
let isLegendVisible = false;
let positionDebounceTimer = null;
let currentPosition = 'fixed'; // 'fixed', 'top', 'bottom'

const TOP_DOCK_OFFSET = 128;
const BOTTOM_DOCK_OFFSET = 60;
const POSITION_DEBOUNCE_DELAY = 16; // ~60fps

function initMapLegend() {
  mapLegendNav = document.querySelector('.map-legend-navigation');
  mapLegendWrapper = document.querySelector('.map-legend-wrapper');
  mapLegendButtons = document.querySelectorAll('.map-legend-button');
  mapLegendIndicator = document.querySelector('.map-legend-indicator');
  mapSection = document.querySelector('.map-container');

  if (!mapLegendNav || !mapLegendWrapper || !mapSection) return;

  // Set initial states
  mapLegendNav.style.display = 'flex';
  mapLegendNav.classList.add('visible');
  isLegendVisible = true;
  applyPosition('fixed'); // Start in fixed position

  // Set all category buttons to active by default
  mapLegendButtons.forEach((button) => {
    // Only activate category buttons (not the "all" button)
    if (button.getAttribute('data-status') !== 'all') {
      button.classList.add('active');
    }

    button.addEventListener('click', () => {
      // Only toggle active state for category buttons
      if (button.getAttribute('data-status') !== 'all') {
        updateActiveButton(button);
      }
    });
  });

  // Set up GSAP initial states
  gsap.set(mapLegendWrapper, {
    width: '40px',
    height: '40px',
    borderRadius: '10rem',
    scale: 0,
    opacity: 0,
  });

  // Initialize with all categories active
  const initialStatuses = Array.from(mapLegendButtons)
    .filter((btn) => btn.getAttribute('data-status') !== 'all')
    .map((btn) => btn.getAttribute('data-status'));

  // Trigger the initial filtering with all categories
  filterMapMarkers(initialStatuses);

  // Create the main ScrollTrigger for legend visibility
  createScrollTrigger();

  // Add resize listener to refresh ScrollTrigger
  window.addEventListener(
    'resize',
    () => {
      if (scrollTrigger) {
        scrollTrigger.refresh();
      }
    },
    { passive: true }
  );

  // Add scroll listener for position updates when visible
  window.addEventListener('scroll', handleScroll, { passive: true });

  // Start the intro animation immediately
  animateLegendEnter();
}

function createScrollTrigger() {
  // Kill existing ScrollTrigger if it exists
  if (scrollTrigger) {
    scrollTrigger.kill();
  }

  scrollTrigger = ScrollTrigger.create({
    trigger: mapSection,
    start: 'top 25%', // Start animation when map section is 25% from top
    end: 'bottom 25%', // End animation when map section is 25% from bottom
    onEnter: () => {
      if (!isLegendVisible && !isAnimating) {
        animateLegendEnter();
      }
    },
    onLeave: () => {
      if (isLegendVisible && !isAnimating) {
        animateLegendExit();
      }
    },
    onEnterBack: () => {
      if (!isLegendVisible && !isAnimating) {
        animateLegendEnter();
      }
    },
    onLeaveBack: () => {
      if (isLegendVisible && !isAnimating) {
        animateLegendExit();
      }
    },
  });
}

function handleScroll() {
  if (!isLegendVisible || mapLegendNav.style.display !== 'flex') return;

  // Check if we're at a docking threshold for immediate response
  const sectionRect = mapSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  const topDockThreshold = TOP_DOCK_OFFSET;
  const bottomDockThreshold = viewportHeight * 0.2;

  // Check if we're hitting a docking threshold
  const isAtTopDock = sectionRect.top + topDockThreshold > 0;
  const isAtBottomDock = sectionRect.bottom <= bottomDockThreshold;
  const isInMiddle = !isAtTopDock && !isAtBottomDock;

  // Determine what position we should be in
  let targetPosition;
  if (isAtTopDock) {
    targetPosition = 'top';
  } else if (isAtBottomDock) {
    targetPosition = 'bottom';
  } else {
    targetPosition = 'fixed';
  }

  // If we're at a docking threshold and position needs to change, update immediately
  if (targetPosition !== currentPosition) {
    currentPosition = targetPosition;
    applyPosition(targetPosition);

    // Clear any existing debounce timer
    if (positionDebounceTimer) {
      clearTimeout(positionDebounceTimer);
      positionDebounceTimer = null;
    }
  } else {
    // If we're in the middle zone, use debounced updates to prevent rapid switching
    if (positionDebounceTimer) {
      clearTimeout(positionDebounceTimer);
    }

    positionDebounceTimer = setTimeout(() => {
      updatePosition();
    }, POSITION_DEBOUNCE_DELAY);
  }
}

function updateActiveButton(button) {
  // Toggle active state instead of removing active from all buttons
  button.classList.toggle('active');

  // Get all currently active filters - NEW multiple filter support
  const activeFilters = Array.from(mapLegendButtons)
    .filter((btn) => btn.classList.contains('active'))
    .map((btn) => btn.getAttribute('data-status'));

  // If no filters are active, activate all filters by default
  if (activeFilters.length === 0) {
    mapLegendButtons.forEach((btn) => {
      if (btn.getAttribute('data-status') !== 'all') {
        btn.classList.add('active');
      }
    });
    // Get all filter types after making all active
    filterMapMarkers(
      Array.from(mapLegendButtons)
        .filter((btn) => btn.getAttribute('data-status') !== 'all')
        .map((btn) => btn.getAttribute('data-status'))
    );
  } else {
    // Otherwise, filter using the currently active filters
    filterMapMarkers(activeFilters);
  }
}

function updatePosition() {
  if (!mapSection || !mapLegendNav) return;

  const sectionRect = mapSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // Check if section is completely out of view
  if (sectionRect.bottom <= 0 || sectionRect.top >= viewportHeight) {
    if (isLegendVisible && !isAnimating) {
      animateLegendExit();
    }
    return;
  }

  // Calculate docking thresholds
  const topDockThreshold = TOP_DOCK_OFFSET;
  const bottomDockThreshold = viewportHeight * 0.2; // 20% of viewport height

  let newPosition;

  // Determine position based on section location
  if (sectionRect.top + topDockThreshold > 0) {
    // Section is near the top - position legend at top
    newPosition = 'top';
  } else if (sectionRect.bottom <= bottomDockThreshold) {
    // Section is near the bottom - position legend at bottom
    newPosition = 'bottom';
  } else {
    // Section is in middle - use fixed positioning
    newPosition = 'fixed';
  }

  // Immediate position change when hitting docking thresholds
  if (newPosition !== currentPosition) {
    currentPosition = newPosition;
    applyPosition(newPosition);

    // Clear any existing debounce timer since we just changed position
    if (positionDebounceTimer) {
      clearTimeout(positionDebounceTimer);
      positionDebounceTimer = null;
    }
  }
}

function applyPosition(position) {
  if (!mapLegendNav) return;

  switch (position) {
    case 'fixed':
      mapLegendNav.classList.add('fixed');
      mapLegendNav.classList.remove('absolute');
      mapLegendNav.style.top = '20px';
      mapLegendNav.style.bottom = 'auto';
      break;
    case 'top':
      mapLegendNav.classList.remove('fixed');
      mapLegendNav.classList.add('absolute');
      mapLegendNav.style.top = 'calc(8rem + 20px)';
      mapLegendNav.style.bottom = 'auto';
      break;
    case 'bottom':
      mapLegendNav.classList.remove('fixed');
      mapLegendNav.classList.add('absolute');
      mapLegendNav.style.top = 'auto';
      mapLegendNav.style.bottom = '20px';
      break;
  }
}

function animateLegendEnter() {
  if (!mapLegendNav || !mapLegendWrapper || isAnimating) return;

  if (legendTimeline) legendTimeline.kill();
  isAnimating = true;
  isLegendVisible = true;

  // Ensure legend is visible and positioned
  mapLegendNav.style.display = 'flex';
  mapLegendNav.classList.add('visible');
  applyPosition(currentPosition);

  // Reset CSS variables to initial state
  mapLegendWrapper.classList.remove('gradient-active');
  void mapLegendWrapper.offsetWidth;

  // Set the CSS variables directly on the wrapper and navigation elements
  mapLegendNav.style.setProperty('--tab-bg-opacity', '1');
  mapLegendNav.style.setProperty('--tab-glow-opacity', '0.8');
  mapLegendNav.style.setProperty('--tab-glow-spread', '25px');
  mapLegendNav.style.setProperty('--tab-glow-color', 'rgba(226, 64, 122, 0.8)');

  void mapLegendNav.offsetWidth;

  const activeButton = document.querySelector('.map-legend-button.active');

  // Create reversible timeline
  legendTimeline = gsap.timeline({
    onComplete: () => {
      isAnimating = false;
      // Refresh ScrollTrigger after animation completes
      if (scrollTrigger) {
        scrollTrigger.refresh();
      }
    },
  });

  // Animation sequence
  legendTimeline
    // First appear as a glowing gradient circle with a subtle pop
    .to(mapLegendWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
    })
    // Brief pause to show the gradient effect
    .to({}, { duration: 0.15 })
    // Start expansion of the wrapper
    .to(
      mapLegendWrapper,
      {
        width: 'auto',
        height: 'auto',
        borderRadius: '3rem',
        duration: 0.6,
        ease: 'power2.inOut',
      },
      'expand'
    )
    // Fade the glow
    .to(
      mapLegendNav,
      {
        '--tab-glow-opacity': 0,
        '--tab-glow-spread': '0px',
        duration: 0.3,
        ease: 'power2.out',
      },
      'expand'
    )
    // Then fade the gradient (this makes the frosted glass appear)
    .to(
      mapLegendNav,
      {
        '--tab-bg-opacity': 0,
        duration: 0.45,
        ease: 'power2.out',
      },
      'expand'
    )
    .addLabel('containerExpanded', '-=0.2');

  if (activeButton && mapLegendIndicator) {
    legendTimeline.fromTo(
      mapLegendIndicator,
      {
        width: '50%',
        x: activeButton.offsetLeft + activeButton.offsetWidth / 2,
        opacity: 0,
      },
      {
        width: activeButton.offsetWidth,
        x: activeButton.offsetLeft,
        opacity: 1,
        duration: 0.5,
        ease: 'power2.out',
      },
      'containerExpanded'
    );
  }

  legendTimeline.to(
    mapLegendButtons,
    {
      opacity: 1,
      duration: 0.5,
      stagger: 0.05,
      ease: 'power2.out',
    },
    'containerExpanded'
  );
}

function animateLegendExit() {
  if (
    !mapLegendNav ||
    !mapLegendWrapper ||
    mapLegendNav.style.display !== 'flex' ||
    isAnimating
  )
    return;

  if (legendTimeline) legendTimeline.kill();
  isAnimating = true;
  isLegendVisible = false;

  // Create exit timeline
  legendTimeline = gsap.timeline({
    onComplete: () => {
      mapLegendNav.style.display = 'none';
      mapLegendNav.classList.remove('visible');
      isAnimating = false;
      // Refresh ScrollTrigger after animation completes
      if (scrollTrigger) {
        scrollTrigger.refresh();
      }
    },
  });

  legendTimeline
    .to([mapLegendButtons, mapLegendIndicator], {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
    })
    .addLabel('buttonsGone', '+=0.1')
    .to(
      mapLegendWrapper,
      {
        width: '40px',
        height: '40px',
        borderRadius: '10rem',
        duration: 0.6,
        ease: 'power2.inOut',
      },
      'buttonsGone'
    )
    .to(mapLegendWrapper, {
      scale: 0,
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
    });
}

function filterMapMarkers(statuses) {
  // Updated to support arrays of statuses
  document.dispatchEvent(
    new CustomEvent('mapFilterChanged', {
      detail: {
        statuses: Array.isArray(statuses) ? statuses : [statuses],
      },
    })
  );
}

// Function to refresh ScrollTrigger after map expansion
function refreshMapLegendScrollTrigger() {
  if (scrollTrigger) {
    scrollTrigger.refresh();
  }
}

// Initialize when document is ready
document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;
  setTimeout(initMapLegend, 300);
});

export { initMapLegend, filterMapMarkers, refreshMapLegendScrollTrigger };

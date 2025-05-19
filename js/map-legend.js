let mapLegendNav,
  mapLegendWrapper,
  mapLegendButtons,
  mapLegendIndicator,
  mapSection;
let legendTimeline = null;
let isAnimating = false;

const TOP_DOCK_OFFSET = 128;
const BOTTOM_DOCK_OFFSET = 60;
const BOTTOM_DOCK_TRIGGER = 300;

function initMapLegend() {
  mapLegendNav = document.querySelector('.map-legend-navigation');
  mapLegendWrapper = document.querySelector('.map-legend-wrapper');
  mapLegendButtons = document.querySelectorAll('.map-legend-button');
  mapLegendIndicator = document.querySelector('.map-legend-indicator');
  mapSection = document.querySelector('.map-container');

  if (!mapLegendNav || !mapLegendWrapper || !mapSection) return;

  // Set initial states
  mapLegendNav.style.display = 'none';
  mapLegendNav.classList.remove('visible');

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

  ScrollTrigger.create({
    trigger: '.map-container',
    start: 'top 20%',
    end: 'bottom 50%',
    onEnter: () => animateLegendEnter(),
    onLeave: () => animateLegendExit(),
    onEnterBack: () => animateLegendEnter(),
    onLeaveBack: () => animateLegendExit(),
    onUpdate: (self) => {
      if (
        self.progress > 0 &&
        self.progress < 1 &&
        mapLegendNav.style.display === 'flex'
      ) {
        updatePosition();
      }
    },
  });

  window.addEventListener(
    'scroll',
    () => {
      if (mapLegendNav.style.display === 'flex') {
        updatePosition();
      }
    },
    { passive: true }
  );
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
  const sectionRect = mapSection.getBoundingClientRect();

  if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
    if (!isAnimating) animateLegendExit();
    return;
  }

  // Use a percentage of the viewport height for responsiveness
  const bottomThreshold = window.innerHeight * 0.2; // Adjust as needed (20%)

  if (sectionRect.top + TOP_DOCK_OFFSET > 0) {
    setTopPosition();
  } else if (sectionRect.bottom <= bottomThreshold) {
    setBottomPosition();
  } else {
    setFixedPosition();
  }
}

function setFixedPosition() {
  mapLegendNav.classList.add('fixed');
  mapLegendNav.classList.remove('absolute');
  mapLegendNav.style.top = '20px';
  mapLegendNav.style.bottom = 'auto';
}

function setTopPosition() {
  mapLegendNav.classList.remove('fixed');
  mapLegendNav.classList.add('absolute');
  mapLegendNav.style.top = 'calc(8rem + 20px)';
  mapLegendNav.style.bottom = 'auto';
}

function setBottomPosition() {
  mapLegendNav.classList.remove('fixed');
  mapLegendNav.classList.add('absolute');
  mapLegendNav.style.top = 'auto';
  mapLegendNav.style.bottom = '20px';
}

function animateLegendEnter() {
  if (!mapLegendNav || !mapLegendWrapper) return;

  if (legendTimeline) legendTimeline.kill();
  isAnimating = true;

  // 1. First set the display property to make it visible
  mapLegendNav.style.display = 'flex';
  mapLegendNav.classList.add('visible');
  setFixedPosition();

  // 2. Reset CSS variables to initial state - CRITICAL for the glow effect to work properly
  mapLegendWrapper.classList.remove('gradient-active');

  // Force a browser reflow between display change and setting variables
  void mapLegendWrapper.offsetWidth;

  // 3. Set the CSS variables directly on the wrapper and navigation elements
  mapLegendNav.style.setProperty('--tab-bg-opacity', '1');
  mapLegendNav.style.setProperty('--tab-glow-opacity', '0.8');
  mapLegendNav.style.setProperty('--tab-glow-spread', '25px');
  mapLegendNav.style.setProperty('--tab-glow-color', 'rgba(226, 64, 122, 0.8)');

  // 4. Force another browser reflow before starting animation
  void mapLegendNav.offsetWidth;

  const activeButton = document.querySelector('.map-legend-button.active');

  // Match accordion.css timing exactly but increase by 50%
  const expansionDuration = 0.85; // Keep this the same
  const gradientFadeDuration = expansionDuration * 0.75; // Increased from 0.25 to 0.375 (50% longer)
  const glowFadeDuration = gradientFadeDuration * 0.5; // Still half of gradient fade duration

  legendTimeline = gsap
    .timeline({
      onComplete: () => {
        isAnimating = false;
        updatePosition();
      },
    })
    // First appear as a glowing gradient circle with a subtle pop
    .to(mapLegendWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
      onStart: () => {
        setFixedPosition();
      },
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
        duration: expansionDuration,
        ease: 'power2.inOut',
      },
      'expand'
    )

    // IMPORTANT: Target ONLY the CSS variables with separate .to() calls
    // First, fade the glow
    .to(
      mapLegendNav,
      {
        '--tab-glow-opacity': 0,
        '--tab-glow-spread': '0px',
        duration: glowFadeDuration,
        ease: 'power2.out',
      },
      'expand'
    )

    // Then fade the gradient (this makes the frosted glass appear)
    .to(
      mapLegendNav,
      {
        '--tab-bg-opacity': 0,
        duration: gradientFadeDuration,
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
    mapLegendNav.style.display !== 'flex'
  )
    return;

  if (legendTimeline) legendTimeline.kill();
  isAnimating = true;

  legendTimeline = gsap
    .timeline({
      onComplete: () => {
        mapLegendNav.style.display = 'none';
        isAnimating = false;
      },
    })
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
        onStart: () => {
          updatePosition();
        },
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

// Initialize GSAP ScrollTrigger for map legend positioning
function initMapLegendScroll() {
  const mapLegend = document.querySelector('.map-legend');
  const mapSection = document.querySelector('.map-section');

  if (!mapLegend || !mapSection) return;

  // Create ScrollTrigger for the map legend
  ScrollTrigger.create({
    trigger: mapSection,
    start: 'top+=8rem top+=68', // Shift the switch 8rem lower
    end: 'bottom bottom-=20',
    onUpdate: (self) => {
      if (!mapLegendNav.classList.contains('visible')) return;

      gsap.set(mapLegendNav, {
        position: !self.isActive ? 'absolute' : 'fixed',
        top: self.direction < 0 || self.isActive ? '20px' : 'auto',
        bottom: self.direction > 0 && !self.isActive ? '20px' : 'auto',
      });
    },
  });
}

// Call the initialization function when the document is ready
document.addEventListener('DOMContentLoaded', initMapLegendScroll);

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;
  setTimeout(initMapLegend, 300);
});

export { initMapLegend, filterMapMarkers };

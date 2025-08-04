let mapLegendNav,
  mapLegendWrapper,
  mapLegendButtons,
  mapLegendIndicator,
  mapSection;

let legendTimeline = null;
let scrollTrigger = null;
let isLegendVisible = false;
let currentPosition = 'fixed'; // 'fixed', 'top', 'bottom'
let ticking = false; // rAF scroll batching

const TOP_DOCK_OFFSET = 128;
const BOTTOM_DOCK_OFFSET = 60;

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
  applyPosition('fixed');

  // Set category buttons active by default (except "all")
  mapLegendButtons.forEach((button) => {
    if (button.getAttribute('data-status') !== 'all') {
      button.classList.add('active');
    }
    button.addEventListener('click', () => {
      if (button.getAttribute('data-status') !== 'all') {
        updateActiveButton(button);
      }
    });
  });

  // GSAP initial states for wrapper (matches your original)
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
  filterMapMarkers(initialStatuses);

  // Build a single reversible timeline
  createLegendTimeline();

  // ScrollTrigger to control play/reverse
  createScrollTrigger();

  // Resize -> refresh ST and re-evaluate indicator math if needed
  window.addEventListener(
    'resize',
    () => {
      if (scrollTrigger) scrollTrigger.refresh();
      if (legendTimeline) legendTimeline.invalidate();
    },
    { passive: true }
  );

  // Scroll -> position updates (batched with rAF)
  window.addEventListener('scroll', onScroll, { passive: true });

  // Don't start animation on load - let ScrollTrigger handle it
  // The legend will animate when the user scrolls to the map section
}

/* ---------- Helpers ---------- */

const getActiveButton = () =>
  document.querySelector('.map-legend-button.active') || mapLegendButtons[0];

function createLegendTimeline() {
  if (legendTimeline) legendTimeline.kill();

  // Ensure visual vars are reset before playing forward
  const setVisualVars = () => {
    mapLegendWrapper.classList.remove('gradient-active');
    void mapLegendWrapper.offsetWidth;

    mapLegendNav.style.setProperty('--tab-bg-opacity', '1');
    mapLegendNav.style.setProperty('--tab-glow-opacity', '0.8');
    mapLegendNav.style.setProperty('--tab-glow-spread', '25px');
    mapLegendNav.style.setProperty(
      '--tab-glow-color',
      'rgba(226, 64, 122, 0.8)'
    );

    void mapLegendNav.offsetWidth;
  };

  legendTimeline = gsap.timeline({
    paused: true,
    onStart: () => {
      // Make sure it is visible while playing forward or reversing mid-flight
      mapLegendNav.style.display = 'flex';
      mapLegendNav.classList.add('visible');
      isLegendVisible = true;
      applyPosition(currentPosition);
      setVisualVars();
    },
    onComplete: () => {
      // Fully open - reset timeline to beginning for next use
      legendTimeline.progress(1).pause();
      if (scrollTrigger) scrollTrigger.refresh();
    },
    onReverseComplete: () => {
      // Fully closed - reset timeline to beginning for next use
      legendTimeline.progress(0).pause();
      mapLegendNav.style.display = 'none';
      mapLegendNav.classList.remove('visible');
      isLegendVisible = false;
      if (scrollTrigger) scrollTrigger.refresh();
    },
  });

  // === Your original sequence, made reversible ===
  legendTimeline
    // Pop in as glowing circle
    .to(mapLegendWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
    })
    // Brief pause
    .to({}, { duration: 0.15 })
    // Expand container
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
    // Fade glow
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
    // Fade gradient to reveal frosted glass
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

  // Indicator tween with function-based values so it’s always current
  if (mapLegendIndicator) {
    legendTimeline.fromTo(
      mapLegendIndicator,
      {
        width: () => '50%',
        x: () => {
          const btn = getActiveButton();
          return btn ? btn.offsetLeft + btn.offsetWidth / 2 : 0;
        },
        opacity: 0,
      },
      {
        width: () => {
          const btn = getActiveButton();
          return btn ? btn.offsetWidth : 0;
        },
        x: () => {
          const btn = getActiveButton();
          return btn ? btn.offsetLeft : 0;
        },
        opacity: () => {
          // Hide indicator if map area is not close
          return isSectionInDesignatedArea() ? 1 : 0;
        },
        duration: 0.5,
        ease: 'power2.out',
      },
      'containerExpanded'
    );
  }

  // Buttons fade in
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

  // Start in the closed state, ready to play forward
  legendTimeline.progress(0).pause(0);
}

function createScrollTrigger() {
  if (scrollTrigger) scrollTrigger.kill();

  scrollTrigger = ScrollTrigger.create({
    trigger: mapSection,
    start: 'top 25%',
    end: 'bottom 25%',
    onEnter: () => {
      // Only animate if section is actually in the designated area
      if (isSectionInDesignatedArea()) {
        if (legendTimeline) {
          legendTimeline.progress(0).invalidate().play();
        }
      }
    },
    onLeave: () => {
      if (legendTimeline) {
        legendTimeline.reverse();
      }
    },
    onEnterBack: () => {
      // Only animate if section is actually in the designated area
      if (isSectionInDesignatedArea()) {
        if (legendTimeline) {
          legendTimeline.progress(0).invalidate().play();
        }
      }
    },
    onLeaveBack: () => {
      if (legendTimeline) {
        legendTimeline.reverse();
      }
    },
  });
}

function onScroll() {
  if (!isLegendVisible || mapLegendNav.style.display !== 'flex') return;
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(() => {
      updatePosition();
      ticking = false;
    });
  }
}

function updateActiveButton(button) {
  button.classList.toggle('active');

  const activeFilters = Array.from(mapLegendButtons)
    .filter((btn) => btn.classList.contains('active'))
    .map((btn) => btn.getAttribute('data-status'));

  if (activeFilters.length === 0) {
    mapLegendButtons.forEach((btn) => {
      if (btn.getAttribute('data-status') !== 'all') {
        btn.classList.add('active');
      }
    });
    filterMapMarkers(
      Array.from(mapLegendButtons)
        .filter((btn) => btn.getAttribute('data-status') !== 'all')
        .map((btn) => btn.getAttribute('data-status'))
    );
  } else {
    filterMapMarkers(activeFilters);
  }

  // If indicator is visible, refresh its dynamic targets
  if (legendTimeline && legendTimeline.isActive()) {
    legendTimeline.invalidate();
  }
}

function updatePosition() {
  if (!mapSection || !mapLegendNav) return;

  const sectionRect = mapSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // If the section is out of view, let ScrollTrigger handle visibility
  if (sectionRect.bottom <= 0 || sectionRect.top >= viewportHeight) return;

  const topDockThreshold = TOP_DOCK_OFFSET;
  const bottomDockThreshold = Math.max(
    viewportHeight * 0.2,
    BOTTOM_DOCK_OFFSET
  );

  let newPosition;
  if (sectionRect.top + topDockThreshold > 0) {
    newPosition = 'top';
  } else if (sectionRect.bottom <= bottomDockThreshold) {
    newPosition = 'bottom';
  } else {
    newPosition = 'fixed';
  }

  if (newPosition !== currentPosition) {
    currentPosition = newPosition;
    applyPosition(newPosition);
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

/* ---------- Public API kept for compatibility ---------- */

// Check if map section is in the designated viewport area
function isSectionInDesignatedArea() {
  if (!mapSection) return false;

  const sectionRect = mapSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // Check if section is within the designated area (25% from top to 25% from bottom)
  const topBoundary = viewportHeight * 0.25;
  const bottomBoundary = viewportHeight * 0.75;

  return sectionRect.top < bottomBoundary && sectionRect.bottom > topBoundary;
}

function animateLegendEnter() {
  if (!legendTimeline) return;
  // Only animate if section is in designated area
  if (isSectionInDesignatedArea()) {
    legendTimeline.progress(0).invalidate().play();
  }
}

function animateLegendExit() {
  if (!legendTimeline) return;
  legendTimeline.reverse();
}

function filterMapMarkers(statuses) {
  document.dispatchEvent(
    new CustomEvent('mapFilterChanged', {
      detail: {
        statuses: Array.isArray(statuses) ? statuses : [statuses],
      },
    })
  );
}

function refreshMapLegendScrollTrigger() {
  if (scrollTrigger) scrollTrigger.refresh();
}

/* ---------- Boot ---------- */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;
  setTimeout(initMapLegend, 300);
});

export { initMapLegend, filterMapMarkers, refreshMapLegendScrollTrigger };

/**
 * @fileoverview Fullscreen Carousel - provides fullscreen viewing capability for property images
 * Uses GSAP for smooth transitions and performance optimizations
 */

// Module-level state variables
let isFullScreenActive = false;
let fullscreenTimeline;
let carouselElement = null;
let originalCarouselRect = null;
let originalScrollPosition = 0;
let fullscreenOverlay = null;
let fullscreenContainer = null;

/**
 * Initialize the fullscreen carousel functionality
 */
export function initFullscreenCarousel() {
  // Create overlay for fullscreen mode if it doesn't exist
  if (!document.querySelector('.carousel-fullscreen-overlay')) {
    createFullscreenOverlay();
  }

  // Add fullscreen toggle button to carousel container
  addFullscreenButton();

  // Setup event listeners
  setupFullscreenEvents();
}

/**
 * Create the fullscreen overlay DOM structure
 */
function createFullscreenOverlay() {
  const overlayTemplate = `
    <div class="carousel-fullscreen-overlay">
      <div class="carousel-fullscreen-container">
        <!-- The carousel will be moved here during fullscreen -->
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', overlayTemplate);
  fullscreenOverlay = document.querySelector('.carousel-fullscreen-overlay');
  fullscreenContainer = document.querySelector(
    '.carousel-fullscreen-container'
  );
}

/**
 * Add the fullscreen toggle button to the carousel
 */
function addFullscreenButton() {
  const carouselContainer = document.querySelector('.property-modal-carousel');
  if (!carouselContainer) return;

  // Check if button already exists
  if (carouselContainer.querySelector('.fullscreen-toggle')) return;

  const fullscreenButton = document.createElement('button');
  fullscreenButton.className = 'fullscreen-toggle';
  fullscreenButton.setAttribute('aria-label', 'Toggle fullscreen');
  fullscreenButton.setAttribute('title', 'View in fullscreen');
  fullscreenButton.setAttribute('type', 'button');

  // SVG for expand icon
  fullscreenButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 3h6v6"></path>
      <path d="M9 21H3v-6"></path>
      <path d="M21 3l-7 7"></path>
      <path d="M3 21l7-7"></path>
    </svg>
  `;

  carouselContainer.appendChild(fullscreenButton);
}

/**
 * Set up event listeners for fullscreen functionality
 */
function setupFullscreenEvents() {
  // Listen for fullscreen toggle button click
  document.addEventListener('click', (e) => {
    if (e.target.closest('.fullscreen-toggle')) {
      toggleFullscreen();
    }
  });

  // Listen for clicks on the overlay (to close when clicking outside)
  fullscreenOverlay?.addEventListener('click', (e) => {
    // Only close if clicking the overlay itself, not its children
    if (e.target === fullscreenOverlay) {
      exitFullscreen();
    }
  });

  // Listen for ESC key to exit fullscreen
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isFullScreenActive) {
      exitFullscreen();
    }

    // Add keyboard navigation for carousel in fullscreen mode
    if (isFullScreenActive) {
      // Left arrow to go to previous slide
      if (e.key === 'ArrowLeft') {
        if (window.propertyCarouselModule) {
          window.propertyCarouselModule.navigateCarousel(-1);
        }
      }
      // Right arrow to go to next slide
      else if (e.key === 'ArrowRight') {
        if (window.propertyCarouselModule) {
          window.propertyCarouselModule.navigateCarousel(1);
        }
      }
    }
  });

  // Setup focus trap for accessibility
  setupFullscreenFocusTrap();
}

/**
 * Set up focus trap for fullscreen mode for better accessibility
 */
function setupFullscreenFocusTrap() {
  // We need to trap focus within the fullscreen overlay when active
  fullscreenOverlay?.addEventListener('keydown', (e) => {
    if (!isFullScreenActive) return;

    // Get all focusable elements
    const focusableElements = fullscreenOverlay.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Handle tab navigation to keep focus trapped inside modal
    if (e.key === 'Tab') {
      // Shift + Tab
      if (e.shiftKey) {
        // If focused on first element, move to last
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      }
      // Tab
      else {
        // If focused on last element, move to first
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  });
}

/**
 * Toggle between fullscreen and normal carousel view
 */
function toggleFullscreen() {
  if (isFullScreenActive) {
    exitFullscreen();
  } else {
    enterFullscreen();
  }
}

/**
 * Enter fullscreen mode
 */
function enterFullscreen() {
  if (isFullScreenActive) return;

  // Store current carousel element and get its dimensions
  carouselElement = document.querySelector('.carousel-container');
  if (!carouselElement) return;

  // Store original position for animation
  originalCarouselRect = carouselElement.getBoundingClientRect();
  originalScrollPosition = window.scrollY;

  // Store current carousel index to maintain position
  const activeIndex = getActiveCarouselIndex();

  // Store the element that currently has focus to restore it later if needed
  const previouslyFocusedElement = document.activeElement;
  if (previouslyFocusedElement) {
    carouselElement.dataset.previousFocus = true;
  }

  // Prepare carousel element with will-change for better performance
  carouselElement.style.willChange = 'transform, width, height';

  // Create GSAP timeline for smooth animation
  createFullscreenTimeline();

  // Update button to show close icon
  updateFullscreenButtonIcon(true);

  // Play the animation
  fullscreenTimeline.play();

  // Update state
  isFullScreenActive = true;

  // Lock body scroll to prevent background content scrolling
  document.body.style.overflow = 'hidden';

  // Ensure focus moves to fullscreen close button for accessibility
  setTimeout(() => {
    const closeButton = document.querySelector('.fullscreen-toggle');
    if (closeButton) {
      closeButton.focus();
    }

    // Announce for screen readers
    announceScreenReaderMessage(
      'Entered fullscreen image view. Press Escape to exit.'
    );
  }, 100);
}

/**
 * Exit fullscreen mode
 */
function exitFullscreen() {
  if (!isFullScreenActive) return;

  // Find original toggle button to restore focus to it
  const originalToggle = document.querySelector(
    '.property-modal-carousel .fullscreen-toggle'
  );

  // Reverse the animation
  fullscreenTimeline.reverse();

  // Update button to show expand icon
  updateFullscreenButtonIcon(false);

  // Update state
  isFullScreenActive = false;

  // Restore body scroll
  document.body.style.overflow = '';

  // Restore focus to the original fullscreen button after animation completes
  setTimeout(() => {
    if (originalToggle) {
      originalToggle.focus();
    }

    // Announce for screen readers
    announceScreenReaderMessage('Exited fullscreen image view.');
  }, 500);
}

/**
 * Announce a message to screen readers
 * @param {string} message - Message to announce
 */
function announceScreenReaderMessage(message) {
  let announcer = document.getElementById('screen-reader-announcer');

  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'screen-reader-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.style.position = 'absolute';
    announcer.style.height = '1px';
    announcer.style.width = '1px';
    announcer.style.overflow = 'hidden';
    announcer.style.clip = 'rect(1px, 1px, 1px, 1px)';
    document.body.appendChild(announcer);
  }

  // Set the message after a brief delay to ensure screen readers catch it
  setTimeout(() => {
    announcer.textContent = message;
  }, 100);
}

/**
 * Update the fullscreen button icon to show expand or close
 * @param {boolean} isFullscreen - Whether fullscreen is active
 */
function updateFullscreenButtonIcon(isFullscreen) {
  const button = document.querySelector('.fullscreen-toggle');
  if (!button) return;

  if (isFullscreen) {
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 6L6 18"></path>
        <path d="M6 6l12 12"></path>
      </svg>
    `;
    button.setAttribute('title', 'Exit fullscreen');
  } else {
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 3h6v6"></path>
        <path d="M9 21H3v-6"></path>
        <path d="M21 3l-7 7"></path>
        <path d="M3 21l7-7"></path>
      </svg>
    `;
    button.setAttribute('title', 'View in fullscreen');
  }
}

/**
 * Create the GSAP animation timeline for fullscreen transitions
 */
function createFullscreenTimeline() {
  if (fullscreenTimeline) {
    // Reset existing timeline
    fullscreenTimeline.clear();
  } else {
    // Create new timeline
    fullscreenTimeline = gsap.timeline({
      paused: true,
      defaults: {
        ease: 'power3.out',
        duration: 0.5,
      },
      onReverseComplete: onFullscreenClosed,
    });
  }

  // Get necessary elements
  const carousel = carouselElement;
  const overlay = fullscreenOverlay;
  const container = fullscreenContainer;

  if (!carousel || !overlay || !container) return;

  // Calculate how to center carousel in the viewport
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const targetWidth = Math.min(viewportWidth * 0.9, 1600);
  const targetHeight = viewportHeight * 0.9;

  // Move the controls and nav with the carousel (not cloned)
  const modalCarousel = carousel.closest('.property-modal-carousel');
  const controls = modalCarousel
    ? modalCarousel.querySelector('.carousel-controls')
    : null;
  const nav = modalCarousel
    ? modalCarousel.querySelector('.carousel-nav')
    : null;

  // Ensure fullscreen close button is present and on top
  let closeBtn = container.querySelector('.fullscreen-close');
  if (!closeBtn) {
    closeBtn = document.createElement('button');
    closeBtn.className = 'fullscreen-close';
    closeBtn.setAttribute('aria-label', 'Close fullscreen');
    closeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg>`;
    closeBtn.style.position = 'absolute';
    closeBtn.style.top = '16px';
    closeBtn.style.right = '16px';
    closeBtn.style.zIndex = '10002';
    closeBtn.style.background = 'rgba(0,0,0,0.7)';
    closeBtn.style.border = 'none';
    closeBtn.style.borderRadius = '50%';
    closeBtn.style.width = '40px';
    closeBtn.style.height = '40px';
    closeBtn.style.display = 'flex';
    closeBtn.style.alignItems = 'center';
    closeBtn.style.justifyContent = 'center';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.color = '#fff';
    closeBtn.addEventListener('click', exitFullscreen);
    container.appendChild(closeBtn);
  }

  fullscreenTimeline
    // Show overlay with slight delay to start fade in
    .to(
      overlay,
      {
        autoAlpha: 1,
        duration: 0.4,
        ease: 'power3.out',
        onStart: () => {
          overlay.style.display = 'flex';
        },
      },
      0
    )
    // Position the carousel to match its original position for a smooth animation
    .set(
      carousel,
      {
        position: 'fixed',
        top: originalCarouselRect.top,
        left: originalCarouselRect.left,
        width: originalCarouselRect.width,
        height: originalCarouselRect.height,
        margin: 0,
        zIndex: 10001,
      },
      0
    )
    // Animate the carousel to fullscreen
    .to(
      carousel,
      {
        duration: 0.5,
        top: '50%',
        left: '50%',
        xPercent: -50,
        yPercent: -50,
        width: targetWidth,
        height: targetHeight,
        ease: 'power3.out',
        force3D: true,
      },
      0.1
    )
    // Move carousel and controls/nav into the fullscreen container
    .add(() => {
      container.appendChild(carousel);
      if (controls) container.appendChild(controls);
      if (nav) container.appendChild(nav);
      // Reset styles for proper display within container
      gsap.set(carousel, {
        position: 'relative',
        top: 'auto',
        left: 'auto',
        xPercent: 0,
        yPercent: 0,
        width: '100%',
        height: '100%',
        margin: 0,
      });
      // Setup fullscreen navigation (if needed)
      setupFullscreenNavigation();
    })
    // Ensure visibility and final scale
    .to(
      container,
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.3,
        ease: 'back.out(1.4)',
      },
      '>-0.3'
    );
}

/**
 * Set up navigation for fullscreen carousel
 */
function setupFullscreenNavigation() {
  // Get necessary elements
  const carouselContainer = document.querySelector('.carousel-container');
  const fullscreenContainer = document.querySelector(
    '.carousel-fullscreen-container'
  );
  const slides = carouselContainer?.querySelectorAll('.carousel-slide');

  if (!carouselContainer || !fullscreenContainer) return;

  // Get controls from original modal and clone them for fullscreen
  const originalControls = document.querySelector(
    '.property-modal-carousel .carousel-controls'
  );
  const originalNav = document.querySelector(
    '.property-modal-carousel .carousel-nav'
  );

  if (originalControls) {
    // Clone controls to ensure they work properly in fullscreen
    const controlsClone = originalControls.cloneNode(true);
    fullscreenContainer.appendChild(controlsClone);

    // Add event listeners to the cloned control buttons
    const prevButton = controlsClone.querySelector('.carousel-prev');
    const nextButton = controlsClone.querySelector('.carousel-next');

    if (prevButton) {
      prevButton.addEventListener('click', () => {
        if (window.propertyCarouselModule) {
          window.propertyCarouselModule.navigateCarousel(-1);
        }
      });
    }

    if (nextButton) {
      nextButton.addEventListener('click', () => {
        if (window.propertyCarouselModule) {
          window.propertyCarouselModule.navigateCarousel(1);
        }
      });
    }
  }

  if (originalNav) {
    // Clone navigation dots
    const navClone = originalNav.cloneNode(true);
    fullscreenContainer.appendChild(navClone);

    // Add event listeners to the cloned dots
    navClone.querySelectorAll('.carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const index = parseInt(dot.dataset.index, 10);
        if (!isNaN(index) && window.propertyCarouselModule) {
          window.propertyCarouselModule.showCarouselSlide(index);
        }
      });
    });
  }

  // Store carousel functionality in global scope for access
  window.carouselFullscreenActive = true;
}

/**
 * Clean up after fullscreen closes
 */
function onFullscreenClosed() {
  // Get necessary elements
  const carousel = document.querySelector('.carousel-container');
  const originalModalCarousel = document.querySelector(
    '.property-modal-carousel'
  );
  const fullscreenContainer = document.querySelector(
    '.carousel-fullscreen-container'
  );

  if (!carousel || !originalModalCarousel) return;

  // Move controls and nav back to the modal
  const controls = fullscreenContainer?.querySelector('.carousel-controls');
  const nav = fullscreenContainer?.querySelector('.carousel-nav');

  if (controls) originalModalCarousel.appendChild(controls);
  if (nav) originalModalCarousel.appendChild(nav);

  // Remove fullscreen close button if present
  const closeBtn = fullscreenContainer?.querySelector('.fullscreen-close');
  if (closeBtn) closeBtn.remove();

  // First, set position back to relative to ensure proper layout
  gsap.set(carousel, {
    position: 'relative',
    top: 'auto',
    left: 'auto',
    width: '100%',
    height: '100%',
  });

  // Move carousel back to original container
  originalModalCarousel.appendChild(carousel);

  // Reset all carousel styles completely after a short delay
  // This ensures the carousel has been moved back before we clear all props
  setTimeout(() => {
    gsap.set(carousel, {
      clearProps: 'all',
    });

    // Reset scroll position if needed
    const activeIndex =
      window.propertyCarouselModule?.getActiveCarouselIndex() || 0;
    carousel.scrollLeft = carousel.offsetWidth * activeIndex;

    // Ensure all dots are updated correctly
    if (window.propertyCarouselModule) {
      window.propertyCarouselModule.updateActiveCarouselDot(activeIndex);
    }
  }, 100);

  // Hide fullscreen overlay
  fullscreenOverlay.style.display = 'none';

  // Reset global flag
  window.carouselFullscreenActive = false;
}

/**
 * Get the active carousel index from the carousel module
 * @returns {number} The current slide index
 */
function getActiveCarouselIndex() {
  // Try to get from the window object where it might be exposed
  if (
    window.propertyCarouselModule &&
    typeof window.propertyCarouselModule.getActiveCarouselIndex === 'function'
  ) {
    return window.propertyCarouselModule.getActiveCarouselIndex();
  }

  // Fallback: try to determine from DOM
  const activeSlide = document.querySelector('.carousel-slide.active');
  if (activeSlide && activeSlide.dataset.index) {
    return parseInt(activeSlide.dataset.index, 10);
  }

  return 0;
}

// Patch the event listener to stop propagation if fullscreen is open
(function patchModalEscBehavior() {
  document.addEventListener(
    'keydown',
    function (e) {
      if (e.key === 'Escape' && isFullScreenActive) {
        e.stopImmediatePropagation(); // Prevent other ESC listeners (like modal close)
        exitFullscreen();
      }
    },
    true
  ); // Use capture to intercept before modal
})();

// Export key functions
export { toggleFullscreen, enterFullscreen, exitFullscreen };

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
let originalControls = null;
let originalNav = null;
let resizeTimeoutId = null;
let isInitialized = false;
let isTransitioning = false;

/**
 * Initialize the fullscreen carousel functionality
 */
export function initFullscreenCarousel() {
  // Only initialize once
  if (isInitialized) return;

  // Create overlay for fullscreen mode if it doesn't exist
  if (!document.querySelector('.carousel-fullscreen-overlay')) {
    createFullscreenOverlay();
  }

  // Add fullscreen toggle button to carousel container
  addFullscreenButton();

  // Setup event listeners
  setupFullscreenEvents();

  // Mark as initialized
  isInitialized = true;

  // Ensure the fullscreen container and overlay references are set
  fullscreenOverlay = document.querySelector('.carousel-fullscreen-overlay');
  fullscreenContainer = document.querySelector(
    '.carousel-fullscreen-container'
  );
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
  // Add button to all property modals when they're created
  const addButtonToModals = () => {
    const carouselContainers = document.querySelectorAll(
      '.property-modal-carousel:not(.has-fullscreen-toggle)'
    );

    carouselContainers.forEach((carouselContainer) => {
      // Mark as processed
      carouselContainer.classList.add('has-fullscreen-toggle');

      // Check if button already exists
      if (carouselContainer.querySelector('.fullscreen-toggle')) return;

      const fullscreenButton = document.createElement('button');
      fullscreenButton.className = 'fullscreen-toggle';
      fullscreenButton.setAttribute('aria-label', 'Toggle fullscreen');
      fullscreenButton.setAttribute('title', 'View in fullscreen');
      fullscreenButton.setAttribute('type', 'button');

      // Add direct click handler instead of relying only on event delegation
      fullscreenButton.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleFullscreen();
      });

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
    });
  };

  // Run immediately
  addButtonToModals();

  // Also run when new modals might be created via mutation observer
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length) {
        addButtonToModals();
      }
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

/**
 * Set up event listeners for fullscreen functionality
 */
function setupFullscreenEvents() {
  // Keep the direct button listeners added in addFullscreenButton
  // but also add this delegated listener for buttons added dynamically
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.fullscreen-toggle')) {
        e.preventDefault();
        e.stopPropagation();
        toggleFullscreen();
      }
    },
    { passive: false }
  );

  // Listen for window resize events to adjust fullscreen dimensions
  window.addEventListener('resize', handleFullscreenResize);

  // Listen for clicks on the overlay (to close when clicking outside)
  if (fullscreenOverlay) {
    fullscreenOverlay.addEventListener(
      'click',
      (e) => {
        // Only close if clicking the overlay itself, not its children
        if (e.target === fullscreenOverlay) {
          exitFullscreen();
        }
      },
      { passive: true }
    );
  }

  // Patch the modal's ESC key event listener to prevent closing modal when fullscreen is active
  document.addEventListener(
    'keydown',
    (e) => {
      if (isFullScreenActive && e.key === 'Escape') {
        e.stopPropagation(); // Prevent other ESC listeners from firing (like modal close)
        e.preventDefault();
        exitFullscreen();
        return false;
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
    },
    true
  ); // Use capture to intercept before modal

  // Setup focus trap for accessibility
  setupFullscreenFocusTrap();

  // Setup swipe gesture detection for closing fullscreen
  setupSwipeGestureDetection();

  // Listen for window resize events
  window.addEventListener('resize', handleFullscreenResize);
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
  // Prevent multiple clicks during transition
  if (isTransitioning) return;

  // Set transitioning state
  isTransitioning = true;

  // Add a timeout to reset the transitioning state in case of errors
  setTimeout(() => {
    isTransitioning = false;
  }, 1000); // Safety timeout after 1 second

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
  if (isFullScreenActive) {
    isTransitioning = false;
    return;
  }

  // Find the carousel element each time to ensure we have the current one
  carouselElement = document.querySelector('.carousel-container');
  if (!carouselElement) {
    console.error('Carousel element not found');
    isTransitioning = false;
    return;
  }

  // Ensure the overlay and container exist
  if (!fullscreenOverlay || !fullscreenContainer) {
    fullscreenOverlay = document.querySelector('.carousel-fullscreen-overlay');
    fullscreenContainer = document.querySelector(
      '.carousel-fullscreen-container'
    );

    if (!fullscreenOverlay || !fullscreenContainer) {
      console.error('Fullscreen overlay or container not found');
      createFullscreenOverlay(); // Try to recreate if missing
      fullscreenOverlay = document.querySelector(
        '.carousel-fullscreen-overlay'
      );
      fullscreenContainer = document.querySelector(
        '.carousel-fullscreen-container'
      );

      if (!fullscreenOverlay || !fullscreenContainer) {
        isTransitioning = false;
        return; // Still not found, exit
      }
    }
  }

  // Immediately capture the current carousel index
  const activeIndex = getActiveCarouselIndex();
  carouselElement.dataset.activeIndex = activeIndex;

  // Store original position for animation
  originalCarouselRect = carouselElement.getBoundingClientRect();
  originalScrollPosition = window.scrollY;

  // Store the element that currently has focus to restore it later if needed
  const previouslyFocusedElement = document.activeElement;
  if (previouslyFocusedElement) {
    carouselElement.dataset.previousFocus = true;
  }

  // Get the modal carousel element which contains the controls and nav
  const modalCarousel = carouselElement.closest('.property-modal-carousel');
  originalControls = modalCarousel
    ? modalCarousel.querySelector('.carousel-controls')
    : null;
  originalNav = modalCarousel
    ? modalCarousel.querySelector('.carousel-nav')
    : null;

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

  // Initial resize check in case the window dimensions changed since page load
  handleFullscreenResize();

  // Ensure focus moves to fullscreen close button for accessibility
  setTimeout(() => {
    const closeButton = fullscreenContainer.querySelector('.fullscreen-close');
    if (closeButton) {
      closeButton.focus();
    }

    // Announce for screen readers
    announceScreenReaderMessage(
      'Entered fullscreen image view. Press Escape to exit.'
    );

    // Reset transitioning state
    isTransitioning = false;
  }, 600);
}

/**
 * Exit fullscreen mode
 */
function exitFullscreen() {
  if (!isFullScreenActive) {
    isTransitioning = false;
    return;
  }

  // Find original toggle button to restore focus to it
  const originalToggle = document.querySelector(
    '.property-modal-carousel .fullscreen-toggle'
  );

  // Save the current carousel position and border-radius for smooth transition back
  const carousel = document.querySelector('.carousel-container');
  const activeIndex = getActiveCarouselIndex();

  if (carousel) {
    // Save current border radius and active index for smooth exit animation
    const currentBorderRadius = window.getComputedStyle(carousel).borderRadius;
    carousel.dataset.exitBorderRadius = currentBorderRadius;
    carousel.dataset.activeIndex = activeIndex;
  }

  // Reverse the animation
  fullscreenTimeline.reverse();

  // Update button to show expand icon
  updateFullscreenButtonIcon(false);

  // Update state
  isFullScreenActive = false;

  // Clear any pending resize timeout
  if (resizeTimeoutId) {
    clearTimeout(resizeTimeoutId);
    resizeTimeoutId = null;
  }

  // Restore focus to the original fullscreen button after animation completes
  setTimeout(() => {
    if (originalToggle) {
      originalToggle.focus();
    }

    // Announce for screen readers
    announceScreenReaderMessage('Exited fullscreen image view.');

    // Reset transitioning state
    isTransitioning = false;
  }, 600);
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
    fullscreenTimeline.kill();
  }

  // Create new timeline
  fullscreenTimeline = gsap.timeline({
    paused: true,
    defaults: {
      ease: 'power3.out',
      duration: 0.5,
    },
    onReverseComplete: onFullscreenClosed,
  });

  // Get necessary elements
  const carousel = carouselElement;
  const overlay = fullscreenOverlay;
  const container = fullscreenContainer;
  const controls = originalControls;
  const nav = originalNav;

  if (!carousel || !overlay || !container) {
    console.error('Missing essential elements for fullscreen animation');
    isTransitioning = false;
    return;
  }

  // Calculate how to center carousel in the viewport
  // These values will be used for the initial animation and can be updated by the resize handler
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const targetWidth = Math.min(viewportWidth * 0.9, 1600);
  const targetHeight = viewportHeight * 0.9;

  // Create fullscreen close button
  let closeBtn = container.querySelector('.fullscreen-close');
  if (!closeBtn) {
    closeBtn = document.createElement('button');
    closeBtn.className = 'fullscreen-close';
    closeBtn.setAttribute('aria-label', 'Close fullscreen');
    closeBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg>`;
    closeBtn.addEventListener('click', exitFullscreen);
    container.appendChild(closeBtn);
  }

  // Animation for controls and nav - prepare for animation by saving original positions
  let controlsRect = null;
  let navRect = null;

  if (controls) controlsRect = controls.getBoundingClientRect();
  if (nav) navRect = nav.getBoundingClientRect();

  // Save the original border-radius from the carousel for smooth transition
  const originalBorderRadius =
    window.getComputedStyle(carousel).borderRadius || '12px';

  // Get the active slide and image for optimized animation
  const activeIndex = getActiveCarouselIndex();
  carousel.dataset.activeIndex = activeIndex;
  const slides = Array.from(carousel.children);
  const activeSlide = activeIndex < slides.length ? slides[activeIndex] : null;

  // Animation sequence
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

          // Set closeBtn opacity to 0 to start
          if (closeBtn) gsap.set(closeBtn, { autoAlpha: 0 });

          // If controls and nav exist, prepare them for animation
          if (controls) {
            gsap.set(controls, {
              position: 'fixed',
              top: controlsRect.top,
              left: controlsRect.left,
              width: controlsRect.width,
              height: controlsRect.height,
              zIndex: 10001,
              opacity: 0, // Start hidden
            });
          }

          if (nav) {
            gsap.set(nav, {
              position: 'fixed',
              top: navRect.top,
              left: navRect.left,
              width: navRect.width,
              height: navRect.height,
              zIndex: 10001,
              opacity: 0, // Start hidden
            });
          }
          // Apply consistent border radius to the entire carousel and slides
          carousel.style.borderRadius = originalBorderRadius;
          carousel.style.overflowY = 'hidden';
          carousel.style.overflowX = 'scroll';
          carousel.style.scrollSnapType = 'x mandatory';

          // Apply overflow hidden to all slides to maintain border radius
          slides.forEach((slide) => {
            slide.style.borderRadius = 'inherit';
            slide.style.overflow = 'hidden';

            // Optimize images for smooth animation
            const img = slide.querySelector('img');
            if (img) {
              img.style.transformOrigin = 'center center';
              img.style.willChange = 'transform';
            }
          });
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
        transformOrigin: 'center center', // Key for expanding from center without shifting
        borderRadius: originalBorderRadius, // Maintain consistent border-radius
      },
      0
    )

    // Animate the carousel to fullscreen with improved animation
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
        borderRadius: '12px', // Match with container border-radius
        ease: 'power3.out',
        force3D: true,
        onUpdate: function () {
          // Continuously update scroll position during animation to keep active slide in view
          const activeIndex = parseInt(carousel.dataset.activeIndex || 0, 10);
          carousel.scrollLeft = carousel.offsetWidth * activeIndex;
        },
      },
      0.05
    ) // Starting slightly sooner for smoother effect

    // Handle the container and final positioning
    .add(() => {
      // Move elements to container
      container.appendChild(carousel);
      if (controls) container.appendChild(controls);
      if (nav) container.appendChild(nav);
      // Reset carousel styles for proper display while maintaining border-radius
      gsap.set(carousel, {
        position: 'relative',
        top: 'auto',
        left: 'auto',
        xPercent: 0,
        yPercent: 0,
        width: '100%',
        height: '100%',
        margin: 0,
        borderRadius: '12px', // Maintain border radius consistently
        overflow: 'auto', // Allow scrolling in fullscreen mode
        overflowX: 'scroll', // Explicitly enable horizontal scrolling
        overflowY: 'hidden', // No vertical scrolling needed
      });

      // Ensure the carousel is scrolled to the correct slide position
      const activeIndex = parseInt(carousel.dataset.activeIndex || 0, 10);
      carousel.scrollLeft = carousel.offsetWidth * activeIndex;

      // Reset controls and nav for proper positioning
      if (controls) {
        gsap.set(controls, {
          position: 'absolute',
          top: '50%',
          left: 0,
          transform: 'translateY(-50%)',
          width: '100%',
          height: 'auto',
        });
      }

      if (nav) {
        gsap.set(nav, {
          position: 'absolute',
          bottom: '24px',
          left: 0,
          top: 'auto',
          width: '100%',
          height: 'auto',
        });
      }
    })

    // Animate in the controls with subtle effects
    .to(
      controls,
      {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      '>-0.2'
    )

    // Animate in the navigation dots
    .to(
      nav,
      {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      '<'
    )

    // Fade in the close button
    .to(
      closeBtn,
      {
        autoAlpha: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      '<'
    )

    // Ensure visibility and final scale of container with improved animation
    .to(
      container,
      {
        autoAlpha: 1,
        scale: 1,
        duration: 0.3,
        ease: 'back.out(1.4)',
        onComplete: function () {
          // Final check to ensure carousel is scrolled to the correct position
          const activeIndex = parseInt(carousel.dataset.activeIndex || 0, 10);
          carousel.scrollLeft = carousel.offsetWidth * activeIndex;

          // Update dots to match current position
          if (window.propertyCarouselModule) {
            window.propertyCarouselModule.updateActiveCarouselDot(activeIndex);
            window.propertyCarouselModule.updateCarouselDotsProgress(
              activeIndex
            );
          }
          // Make sure any carousel slides maintain border radius for images
          const slides = carousel.querySelectorAll('.carousel-slide');
          slides.forEach((slide) => {
            // Apply styling for fullscreen mode
            slide.style.overflow = 'hidden';
            slide.style.flexShrink = '0';
            slide.style.flexBasis = '100%';
            slide.style.scrollSnapAlign = 'start';
            slide.style.borderRadius = '12px'; // Consistent border radius
            slide.style.display = 'flex';
            slide.style.alignItems = 'center';
            slide.style.justifyContent = 'center';

            // Make sure images display with their natural aspect ratio
            const img = slide.querySelector('img');
            if (img) {
              img.style.width = '100%';
              img.style.height = 'auto';
              img.style.objectFit = 'contain';
              img.style.maxHeight = '100%';
              img.style.borderRadius = '12px'; // Apply same border radius to image
            }
          });

          // Ensure navigation buttons work in fullscreen mode
          const prevButton = container.querySelector('.carousel-prev');
          const nextButton = container.querySelector('.carousel-next');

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
        },
      },
      '>-0.3'
    );
}

/**
 * Set up navigation for fullscreen carousel
 */
function setupFullscreenNavigation() {
  // No need to clone or create new controls - we're using the existing ones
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

  if (!carousel || !originalModalCarousel) return;

  // Move controls and navigation back to original container
  const controls = fullscreenContainer?.querySelector('.carousel-controls');
  const nav = fullscreenContainer?.querySelector('.carousel-nav');

  // First, reset position to relative to ensure proper layout
  gsap.set(carousel, {
    position: 'relative',
    top: 'auto',
    left: 'auto',
    width: '100%',
    height: '100%',
  });

  // Move elements back
  originalModalCarousel.appendChild(carousel);
  if (controls) {
    // Reset controls position and append back to modal
    gsap.set(controls, {
      position: 'absolute',
      top: '50%',
      left: 0,
      width: '100%',
      opacity: 1,
      clearProps: 'zIndex',
    });
    originalModalCarousel.appendChild(controls);
  }

  if (nav) {
    // Reset nav position and append back to modal
    gsap.set(nav, {
      position: 'absolute',
      bottom: '1.25rem',
      top: 'auto',
      left: 0,
      width: '100%',
      opacity: 1,
      clearProps: 'zIndex',
    });
    originalModalCarousel.appendChild(nav);
  }
  // Reset all carousel styles completely after a short delay
  // This ensures the carousel has been moved back before we clear all props
  setTimeout(() => {
    // Save the active index before clearing props
    const activeIndex =
      window.propertyCarouselModule?.getActiveCarouselIndex() || 0;

    // Save essential scroll properties that we need to restore
    const origOverflowX = 'scroll';
    const origScrollSnapType = 'x mandatory';

    // Clear all properties but carefully restore specific styles needed
    gsap.set(carousel, {
      clearProps: 'all',
    });

    // Restore scroll behavior properties
    carousel.style.overflowX = origOverflowX;
    carousel.style.scrollSnapType = origScrollSnapType;

    // Reset scroll position
    carousel.scrollLeft = carousel.offsetWidth * activeIndex;

    // Ensure proper border-radius is restored for the carousel and slides
    const carouselStyles = window.getComputedStyle(
      document.querySelector('.property-modal-carousel')
    );
    if (carouselStyles && carouselStyles.borderRadius) {
      carousel.style.borderRadius = carouselStyles.borderRadius;
    }

    // Ensure all dots are updated correctly
    if (window.propertyCarouselModule) {
      window.propertyCarouselModule.updateActiveCarouselDot(activeIndex);
    }

    // Reset any slides that might have had their styles modified
    const slides = carousel.querySelectorAll('.carousel-slide');
    slides.forEach((slide) => {
      // Restore original styling by clearing inline styles
      slide.style.overflow = '';
      slide.style.display = '';
      slide.style.alignItems = '';
      slide.style.justifyContent = '';
      slide.style.borderRadius = '';

      const img = slide.querySelector('img');
      if (img) {
        // Restore original image styling for non-fullscreen view
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.maxHeight = '';
        img.style.borderRadius = '';
      }
    });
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

/**
 * Handle window resize events when the carousel is in fullscreen mode
 * This ensures the carousel dimensions are updated properly when the browser window is resized
 */
function handleFullscreenResize() {
  // Only process if fullscreen is active
  if (!isFullScreenActive || !carouselElement || !fullscreenContainer) return;

  // Debounce the resize event to avoid excessive calculations
  if (resizeTimeoutId) {
    clearTimeout(resizeTimeoutId);
  }
  resizeTimeoutId = setTimeout(() => {
    // Calculate new dimensions based on current viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const newWidth = Math.min(viewportWidth * 0.9, 1600);
    const newHeight = viewportHeight * 0.9;

    // Store the current active index before resize
    const activeIndex = parseInt(carouselElement.dataset.activeIndex || 0, 10);

    // Update the fullscreen container dimensions
    gsap.to(fullscreenContainer, {
      width: newWidth,
      height: newHeight,
      duration: 0.3,
      ease: 'power2.out',
      onUpdate: function () {
        // Continuously update scroll position during resize to keep active slide in view
        if (carouselElement) {
          carouselElement.scrollLeft =
            carouselElement.offsetWidth * activeIndex;
        }
      },
      onComplete: function () {
        // After resizing, ensure the carousel is correctly positioned one final time
        if (carouselElement) {
          // Force a small delay to ensure all DOM measurements are finalized
          setTimeout(() => {
            carouselElement.scrollLeft =
              carouselElement.offsetWidth * activeIndex;

            // Update dots if available
            if (window.propertyCarouselModule) {
              window.propertyCarouselModule.updateActiveCarouselDot(
                activeIndex
              );
              window.propertyCarouselModule.updateCarouselDotsProgress(
                activeIndex
              );
            }
          }, 50);
        }
      },
    });

    resizeTimeoutId = null;
  }, 100); // 100ms debounce delay
}

// Patch the event listener to stop propagation if fullscreen is open
(function patchModalEscBehavior() {
  // This is handled in setupFullscreenEvents now
})();

// Export key functions
export { toggleFullscreen, enterFullscreen, exitFullscreen };

/**
 * Set up swipe gesture detection for closing fullscreen mode
 * Detects a back swipe gesture (right swipe from left edge) to close fullscreen
 */
function setupSwipeGestureDetection() {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let isSwipeInProgress = false;

  // Touch start handler
  const handleTouchStart = (e) => {
    if (!isFullScreenActive || !fullscreenOverlay) return;

    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();
    isSwipeInProgress = true;
  };

  // Touch move handler - provide visual feedback
  const handleTouchMove = (e) => {
    if (!isFullScreenActive || !isSwipeInProgress || !fullscreenOverlay) return;

    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;

    // Only process if it's a horizontal swipe from the left edge
    if (touchStartX < 50 && deltaX > 0 && Math.abs(deltaY) < 100) {
      // Prevent default to avoid interfering with carousel scrolling
      e.preventDefault();

      // Apply visual feedback - smooth transform instead of opacity
      const progress = Math.min(deltaX / 200, 1);
      if (progress > 0.05) {
        const container = fullscreenContainer;
        if (container) {
          // Use transform for smoother animation
          container.style.transform = `translateX(${deltaX * 0.3}px) scale(${1 - progress * 0.05})`;
          container.style.transition = 'none'; // Disable transition during gesture
          fullscreenOverlay.style.opacity = 1 - (progress * 0.4);
        }
      }
    }
  };

  // Touch end handler - detect completed swipe
  const handleTouchEnd = (e) => {
    if (!isFullScreenActive || !isSwipeInProgress || !fullscreenOverlay) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;
    const deltaTime = Date.now() - touchStartTime;

    // Detect swipe: started from left edge, moved right, minimal vertical movement
    const isSwipeFromLeftEdge = touchStartX < 50;
    const isHorizontalSwipe = Math.abs(deltaY) < 100;
    const isRightwardSwipe = deltaX > 100; // Minimum 100px swipe
    const isFastEnough = deltaTime < 500; // Within 500ms

    if (isSwipeFromLeftEdge && isHorizontalSwipe && isRightwardSwipe && isFastEnough) {
      // Smoothly transition from gesture to exit animation
      const container = fullscreenContainer;
      if (container) {
        // Set initial state for smooth exit animation
        container.style.transition = 'transform 0.3s cubic-bezier(0.23, 1, 0.32, 1), opacity 0.3s ease';
        container.style.transform = `translateX(${deltaX}px) scale(0.9)`;
        container.style.opacity = '0.6';
        
        // Trigger exit after a brief moment to allow the transition to start
        setTimeout(() => {
          exitFullscreen();
        }, 50);
      } else {
        exitFullscreen();
      }
    } else {
      // Reset visual feedback smoothly if swipe wasn't completed
      const container = fullscreenContainer;
      if (container) {
        container.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
        container.style.transform = '';
        container.style.opacity = '';
        fullscreenOverlay.style.opacity = '';
        
        // Clear transitions after animation
        setTimeout(() => {
          if (container) {
            container.style.transition = '';
          }
        }, 250);
      } else {
        fullscreenOverlay.style.opacity = '';
      }
    }

    isSwipeInProgress = false;
  };

  // Touch cancel handler
  const handleTouchCancel = () => {
    if (!isFullScreenActive || !fullscreenOverlay) return;

    // Reset visual feedback smoothly
    const container = fullscreenContainer;
    if (container) {
      container.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
      container.style.transform = '';
      container.style.opacity = '';
      fullscreenOverlay.style.opacity = '';
      
      // Clear transitions after animation
      setTimeout(() => {
        if (container) {
          container.style.transition = '';
        }
      }, 250);
    } else {
      fullscreenOverlay.style.opacity = '';
    }
    isSwipeInProgress = false;
  };

  // Add event listeners to the fullscreen overlay
  if (fullscreenOverlay) {
    fullscreenOverlay.addEventListener('touchstart', handleTouchStart, { passive: false });
    fullscreenOverlay.addEventListener('touchmove', handleTouchMove, { passive: false });
    fullscreenOverlay.addEventListener('touchend', handleTouchEnd, { passive: false });
    fullscreenOverlay.addEventListener('touchcancel', handleTouchCancel, { passive: false });
  }

  // Also set up for dynamically created overlays
  document.addEventListener('touchstart', (e) => {
    if (e.target.closest('.carousel-fullscreen-overlay')) {
      handleTouchStart(e);
    }
  }, { passive: false });

  document.addEventListener('touchmove', (e) => {
    if (e.target.closest('.carousel-fullscreen-overlay')) {
      handleTouchMove(e);
    }
  }, { passive: false });

  document.addEventListener('touchend', (e) => {
    if (e.target.closest('.carousel-fullscreen-overlay')) {
      handleTouchEnd(e);
    }
  }, { passive: false });

  document.addEventListener('touchcancel', (e) => {
    if (e.target.closest('.carousel-fullscreen-overlay')) {
      handleTouchCancel(e);
    }
  }, { passive: false });
}

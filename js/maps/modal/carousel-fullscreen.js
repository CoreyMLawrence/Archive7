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
  fullscreenContainer = document.querySelector('.carousel-fullscreen-container');
}

/**
 * Add the fullscreen toggle button to the carousel
 */
function addFullscreenButton() {
  // Add button to all property modals when they're created
  const addButtonToModals = () => {
    const carouselContainers = document.querySelectorAll('.property-modal-carousel:not(.has-fullscreen-toggle)');
    
    carouselContainers.forEach(carouselContainer => {
      // Mark as processed
      carouselContainer.classList.add('has-fullscreen-toggle');
      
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
    });
  };

  // Run immediately
  addButtonToModals();
  
  // Also run when new modals might be created via mutation observer
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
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
  // Listen for fullscreen toggle button click
  document.addEventListener('click', (e) => {
    if (e.target.closest('.fullscreen-toggle')) {
      toggleFullscreen();
    }
  }, { passive: true });

  // Listen for clicks on the overlay (to close when clicking outside)
  fullscreenOverlay?.addEventListener('click', (e) => {
    // Only close if clicking the overlay itself, not its children
    if (e.target === fullscreenOverlay) {
      exitFullscreen();
    }
  }, { passive: true });

  // Patch the modal's ESC key event listener to prevent closing modal when fullscreen is active
  document.addEventListener('keydown', (e) => {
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
  }, true); // Use capture to intercept before modal
  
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
  originalControls = modalCarousel ? modalCarousel.querySelector('.carousel-controls') : null;
  originalNav = modalCarousel ? modalCarousel.querySelector('.carousel-nav') : null;
  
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
    const closeButton = fullscreenContainer.querySelector('.fullscreen-close');
    if (closeButton) {
      closeButton.focus();
    }
    
    // Announce for screen readers
    announceScreenReaderMessage('Entered fullscreen image view. Press Escape to exit.');
  }, 100);
}

/**
 * Exit fullscreen mode
 */
function exitFullscreen() {
  if (!isFullScreenActive) return;
  
  // Find original toggle button to restore focus to it
  const originalToggle = document.querySelector('.property-modal-carousel .fullscreen-toggle');
  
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
  const controls = originalControls;
  const nav = originalNav;
  
  if (!carousel || !overlay || !container) return;
  
  // Calculate how to center carousel in the viewport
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
  
  // Animation sequence
  fullscreenTimeline
    // Show overlay with slight delay to start fade in
    .to(overlay, { 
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
            opacity: 0 // Start hidden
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
            opacity: 0 // Start hidden
          });
        }
      }
    }, 0)
      // Position the carousel to match its original position for a smooth animation
    .set(carousel, {
      position: 'fixed',
      top: originalCarouselRect.top,
      left: originalCarouselRect.left,
      width: originalCarouselRect.width,
      height: originalCarouselRect.height,
      margin: 0,
      zIndex: 10001
    }, 0)
    
    // Store the active carousel index so we can maintain the current slide position
    .add(() => {
      // Store the current slide index before any transformation happens
      const activeIndex = getActiveCarouselIndex();
      carousel.dataset.activeIndex = activeIndex;
    }, 0)
      // Animate the carousel to fullscreen
    .to(carousel, { 
      duration: 0.5,
      top: '50%',
      left: '50%',
      xPercent: -50,
      yPercent: -50,
      width: targetWidth,
      height: targetHeight,
      ease: 'power3.out',
      force3D: true,
      onUpdate: function() {
        // Continuously update scroll position during animation to keep active slide in view
        const activeIndex = parseInt(carousel.dataset.activeIndex || 0, 10);
        if (activeIndex > 0) {
          // Only force scroll position if not on first slide
          carousel.scrollLeft = carousel.offsetWidth * activeIndex;
        }
      }
    }, 0.1)
    
    // Handle the container and final positioning
    .add(() => {
      // Move elements to container
      container.appendChild(carousel);
      if (controls) container.appendChild(controls);
      if (nav) container.appendChild(nav);
        // Reset carousel styles for proper display
      gsap.set(carousel, { 
        position: 'relative',
        top: 'auto',
        left: 'auto',
        xPercent: 0, 
        yPercent: 0,
        width: '100%',
        height: '100%',
        margin: 0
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
          height: 'auto'
        });
      }
      
      if (nav) {
        gsap.set(nav, {
          position: 'absolute',
          bottom: '24px',
          left: 0,
          top: 'auto',
          width: '100%',
          height: 'auto'
        });
      }
    })
    
    // Animate in the controls with subtle effects
    .to(controls, {
      opacity: 1,
      duration: 0.3,
      ease: 'power2.out'
    }, '>-0.2')
    
    // Animate in the navigation dots
    .to(nav, {
      opacity: 1,
      duration: 0.3,
      ease: 'power2.out'
    }, '<')
    
    // Fade in the close button
    .to(closeBtn, {
      autoAlpha: 1,
      duration: 0.3,
      ease: 'power2.out'
    }, '<')
      // Ensure visibility and final scale of container
    .to(container, {
      autoAlpha: 1,
      scale: 1,
      duration: 0.3,
      ease: 'back.out(1.4)',
      onComplete: function() {
        // Final check to ensure carousel is scrolled to the correct position
        const activeIndex = parseInt(carousel.dataset.activeIndex || 0, 10);
        carousel.scrollLeft = carousel.offsetWidth * activeIndex;
        
        // Update dots to match current position
        if (window.propertyCarouselModule) {
          window.propertyCarouselModule.updateActiveCarouselDot(activeIndex);
          window.propertyCarouselModule.updateCarouselDotsProgress(activeIndex);
        }
      }
    }, '>-0.3');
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
  const originalModalCarousel = document.querySelector('.property-modal-carousel');
  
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
    height: '100%'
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
      clearProps: 'zIndex'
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
      clearProps: 'zIndex'
    });
    originalModalCarousel.appendChild(nav);
  }
  
  // Reset all carousel styles completely after a short delay
  // This ensures the carousel has been moved back before we clear all props
  setTimeout(() => {
    gsap.set(carousel, { 
      clearProps: 'all'
    });
    
    // Reset scroll position if needed
    const activeIndex = window.propertyCarouselModule?.getActiveCarouselIndex() || 0;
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
  // This is handled in setupFullscreenEvents now
})();

// Export key functions
export { toggleFullscreen, enterFullscreen, exitFullscreen };

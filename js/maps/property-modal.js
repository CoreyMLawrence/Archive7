/**
 * @fileoverview Property Modal Functionality - handles property detail modals with GSAP animations
 * Uses performance optimized GSAP with requestAnimationFrame for smooth animations
 * Follows Apple/iOS-inspired design pattern from the site's design language
 */

import { propertyManager } from './property-service.js';
import { getPropertyModalTemplate } from './modal/property-modal-template.js';
import {
  setupModalAnimations,
  animateModalClosingFeedback,
  modalTimeline,
} from './modal/property-modal-animations.js';
import {
  DEFAULT_PLACEHOLDERS,
  LOADING_SPINNER,
  renderCarouselContent,
  showCarouselSlide,
  setupCarouselEvents,
  resetCarousel,
} from './modal/property-modal-carousel.js';
import {
  handleResponsiveTitlePosition,
  adjustDetailValueFontSizes,
  getActiveProperty,
  setupResizeObserver,
  debounce,
  hideModal,
  clearCarouselImages,
} from './modal/property-modal-utilities.js';
import {
  renderStandardProperty,
  updateModalContent,
} from './modal/property-modal-renderer.js';

// Module-level state variables
let modalOverlay;
let isPropertyModalOpen = false; // Track if property modal is open
let isClosingPropertyModal = false; // Track if we're already closing the modal

/**
 * Initializes the property modal DOM structure
 */
export function initializePropertyModal() {
  // Create modal overlay if it doesn't exist
  if (!document.querySelector('.property-modal-overlay')) {
    // Insert the modal template into the DOM
    document.body.insertAdjacentHTML('beforeend', getPropertyModalTemplate());

    // Cache DOM elements
    modalOverlay = document.querySelector('.property-modal-overlay');

    // Setup event listeners
    setupModalEvents();

    // Initialize carousel with default placeholders
    renderCarouselContent(DEFAULT_PLACEHOLDERS);

    // Initialize GSAP animations when the DOM is loaded
    if (typeof gsap !== 'undefined') {
      setupModalAnimations();
    } else {
      // Fallback to standard animations if GSAP isn't loaded
      console.log('GSAP animations not available, using CSS transitions.');
    }

    // Subscribe to property changes
    propertyManager.subscribeToActiveProperty((property) => {
      updateModalContent(property, handleResponsiveTitlePosition);
    });
  }

  // Setup resize handler
  window.addEventListener(
    'resize',
    debounce(() => {
      handleResponsiveTitlePosition();
      adjustDetailValueFontSizes();
    }, 100)
  );
}

/**
 * Cache current state for seamless return navigation
 * @param {Object} property - The property object to cache
 */
function cacheCurrentState(property) {
  try {
    // Create comprehensive cache object
    const cache = {
      scrollPosition: window.pageYOffset || document.documentElement.scrollTop,
      propertyId: property.id,
      propertyName: property.name,
      timestamp: Date.now(),
      modalWasOpen: true, // We know it's open when caching
      referrerUrl: window.location.href,
      pageTitle: document.title,
    };

    console.log('Caching property state:', property.name, property.id);

    // Store in sessionStorage (persists for the browser session)
    sessionStorage.setItem('propertyModalCache', JSON.stringify(cache));
  } catch (error) {
    console.warn('Error caching property state:', error);
  }
}

/**
 * Sets up event listeners for the modal
 */
function setupModalEvents() {
  const modalOverlay = document.querySelector('.property-modal-overlay');
  const modalClose = document.querySelector('.property-modal-close');
  const contactBtn = document.querySelector('.modal-btn-secondary');
  const downloadBtn = document.querySelector('.modal-btn-primary');

  // Close modal when clicking close button - ensure this has priority handling
  modalClose.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent any event bubbling

    // Add immediate visual feedback
    modalClose.classList.add('clicked');

    // Start visual closing immediately - using the imported animation function
    const modalContent = document.querySelector('.property-modal');
    animateModalClosingFeedback(modalContent);

    // Close with history update
    closePropertyModal(true);
  });

  // Close modal when clicking outside
  modalOverlay.addEventListener('click', (event) => {
    if (event.target === modalOverlay) {
      closePropertyModal(true);
    }
  });

  // Setup carousel navigation only when needed - will be controlled by renderCarouselContent
  setupCarouselEvents();

  // Add an event listener to disable carousel controls for single images
  document.addEventListener('propertyImagesLoaded', (e) => {
    if (e.detail && e.detail.imageCount <= 1) {
      const carouselNavDots = document.querySelector('.carousel-nav');
      const carouselControls = document.querySelector('.carousel-controls');
      if (carouselNavDots) carouselNavDots.style.display = 'none';
      if (carouselControls) carouselControls.style.display = 'none';
    }
  });

  // Contact button - navigate to property page and open contact modal
  contactBtn.addEventListener('click', () => {
    const property = getActiveProperty();
    if (property && property.id) {
      // Cache current state for seamless return navigation
      cacheCurrentState(property);

      // Navigate to the property page with contact modal trigger
      const propertyUrl = `/properties/${property.id}/?contact=true`;
      window.location.href = propertyUrl;
    } else {
      // Fallback to contact section if no property is active
      closePropertyModal(true);
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        setTimeout(() => {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }, 400);
      }
    }
  });

  // Download button - default behavior, will be overridden for specific properties
  downloadBtn.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('Download brochure for:', getActiveProperty()?.name);
  });

  // Close on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closePropertyModal(true);
    }
  });
}

/**
 * Opens the property modal
 * Uses the central PropertyManager to ensure consistency
 */
export function openPropertyModal() {
  // Make sure modal exists
  if (!document.querySelector('.property-modal-overlay')) {
    initializePropertyModal();
  }

  // Use the activeProperty from the property manager
  const property = propertyManager.getActiveProperty();
  if (!property) {
    console.warn('No active property found when opening modal');
    return;
  }

  // Reset scroll position to top for all scrollable elements
  const modalContent = document.querySelector('.property-modal-content');
  if (modalContent) {
    modalContent.scrollTop = 0;
  }

  const modalDescription = document.querySelector('.property-description');
  if (modalDescription) {
    modalDescription.scrollTop = 0;
  }

  const modalOverlay = document.querySelector('.property-modal-overlay');

  // Fix header width before hiding scrollbar
  const header =
    document.querySelector('header') ||
    document.querySelector('.site-header') ||
    document.querySelector('#header');

  if (header) {
    // Get current width before any changes
    const headerWidth = header.offsetWidth;
    // Set fixed width to prevent layout shift
    header.style.width = `${headerWidth}px`;
    // Store original width value
    header.dataset.originalWidth = headerWidth;
  }

  // Fix map container width to prevent layout shift
  const mapContainer =
    document.querySelector('#map-container') ||
    document.querySelector('.map-container') ||
    document.querySelector('#map');

  if (mapContainer) {
    const currentWidth = mapContainer.offsetWidth;
    mapContainer.style.width = `${currentWidth}px`;
  }

  // Store current body background color
  const currentBodyBg = window.getComputedStyle(document.body).backgroundColor;
  document.body.dataset.originalBg = currentBodyBg;

  // Apply property section background color
  document.body.style.backgroundColor = 'rgba(18, 18, 18, 0.92)';

  // Remove any navigation-closing class in case it was applied previously
  modalOverlay.classList.remove('closing-by-navigation');

  // Simple history state management without changing URL
  if (!isPropertyModalOpen) {
    // Only add history entry once - without changing the URL (no third parameter)
    history.pushState(
      { modalOpen: true, propertyId: property.id },
      property.name || 'Property Details'
    );
    isPropertyModalOpen = true;
    isClosingPropertyModal = false;
  }

  // Use requestAnimationFrame for smooth animations
  requestAnimationFrame(() => {
    // Add active class to trigger CSS transitions
    modalOverlay.classList.add('active');

    // Use GSAP animations if available
    if (window.openPropertyModalAnimation) {
      window.openPropertyModalAnimation();
    } else {
      // Fallback to CSS transitions
      document.body.style.overflow = 'hidden';
    }

    // Setup responsive title positioning
    handleResponsiveTitlePosition();

    // Reset carousel to first slide
    resetCarousel();

    // Attach resize observer to handle window size changes
    setupResizeObserver();
  });
}

/**
 * Closes the property modal
 * @param {boolean} updateHistory - Whether to update browser history (default: true)
 * @param {boolean} byNavigation - Whether close is triggered by navigation event (default: false)
 */
function closePropertyModal(updateHistory = true, byNavigation = false) {
  // Guard clause - don't do anything if modal isn't open
  if (!isPropertyModalOpen) return;

  // Prevent multiple close attempts
  if (isClosingPropertyModal) return;
  isClosingPropertyModal = true;

  const modalOverlay = document.querySelector('.property-modal-overlay');

  // Mark the modal as closing immediately
  isPropertyModalOpen = false;
  modalOverlay.classList.add('closing');

  // Special handling for navigation-triggered closings
  if (byNavigation) {
    // Add a special class for navigation-triggered closings
    modalOverlay.classList.add('closing-by-navigation');

    // Force immediate hide for navigation-triggered closings to prevent flicker
    modalOverlay.style.opacity = '0';
    modalOverlay.style.visibility = 'hidden';
  }

  // Start visual closing animation first (this should always happen)
  // Use GSAP animations if available (but not for navigation-triggered closings)
  if (window.closePropertyModalAnimation && !byNavigation) {
    window.closePropertyModalAnimation();
  } else {
    // Simple non-animated closing for navigation events or when GSAP isn't available
    // Restore header and map widths
    const header =
      document.querySelector('header') ||
      document.querySelector('.site-header') ||
      document.querySelector('#header');

    if (header) {
      header.style.width = '';
      delete header.dataset.originalWidth;
    }

    // Restore map container width
    const mapContainer =
      document.querySelector('#map-container') ||
      document.querySelector('.map-container') ||
      document.querySelector('#map');

    if (mapContainer) {
      mapContainer.style.width = '';
    }

    // Restore original body background
    if (document.body.dataset.originalBg) {
      document.body.style.backgroundColor = document.body.dataset.originalBg;
      delete document.body.dataset.originalBg;
    }

    document.body.style.overflow = '';
  }

  // Remove active class to trigger CSS transitions (if not navigation-triggered)
  if (!byNavigation) {
    modalOverlay.classList.remove('active');
  }

  // Update history if needed (do this immediately, not after a delay)
  if (updateHistory && !byNavigation) {
    history.back();
  }

  // Reset active property reference and scroll positions after animation
  setTimeout(
    () => {
      propertyManager.setActiveProperty(null);

      // Clear carousel images to prepare for next property
      clearCarouselImages();

      // Reset scroll positions
      const modalContent = document.querySelector('.property-modal-content');
      if (modalContent) modalContent.scrollTop = 0;

      const modalDescription = document.querySelector('.property-description');
      if (modalDescription) modalDescription.scrollTop = 0;

      // Clean up resize observer
      if (window._modalResizeObserver) {
        window._modalResizeObserver.disconnect();
        window._modalResizeObserver = null;
      }

      // Reset closing flag after everything is done
      isClosingPropertyModal = false;
      modalOverlay.classList.remove('closing');

      // Reset any clicked state on the close button
      const modalClose = document.querySelector('.property-modal-close');
      if (modalClose) modalClose.classList.remove('clicked');

      // Final cleanup for navigation-based closing
      if (byNavigation) {
        modalOverlay.classList.remove('closing-by-navigation');
        modalOverlay.style.opacity = '';
        modalOverlay.style.visibility = '';
        modalOverlay.classList.remove('active');

        // Restore original body background
        if (document.body.dataset.originalBg) {
          document.body.style.backgroundColor =
            document.body.dataset.originalBg;
          delete document.body.dataset.originalBg;
        }
      }
    },
    byNavigation ? 0 : 300 // Reduce the timeout from 500ms to 300ms for better responsiveness
  );
}

/**
 * Restore cached state when returning to the page
 * @param {boolean} force - Whether to force restoration even if not triggered by navigation
 */
function restoreCachedState(force = false) {
  const cached = sessionStorage.getItem('propertyModalCache');
  if (!cached) return false;

  try {
    const cache = JSON.parse(cached);

    // Only restore if cache is recent (within 5 minutes)
    const isRecent = Date.now() - cache.timestamp < 300000; // 5 minutes

    if (!isRecent) {
      console.log('Cache expired, removing');
      sessionStorage.removeItem('propertyModalCache');
      return false;
    }

    if (!cache.propertyId || !cache.modalWasOpen) {
      console.log('Invalid cache data, removing');
      sessionStorage.removeItem('propertyModalCache');
      return false;
    }

    console.log(
      'Restoring cached property modal state:',
      cache.propertyId,
      cache.propertyName
    );

    // Restore scroll position first (with verification)
    if (typeof cache.scrollPosition === 'number') {
      console.log('Restoring scroll position:', cache.scrollPosition);
      window.scrollTo(0, cache.scrollPosition);
    }

    // Define function to open the cached property modal
    const openCachedModal = () => {
      // Try finding the property using propertyManager methods
      let property = null;

      // Use getPropertyById if available
      if (typeof propertyManager.getPropertyById === 'function') {
        property = propertyManager.getPropertyById(cache.propertyId);
      }

      // Fallback: find property in the properties array
      if (!property && propertyManager.properties) {
        property = propertyManager.properties.find(
          (p) => p.id === cache.propertyId || p.slug === cache.propertyId
        );
      }

      if (property) {
        console.log('Found cached property, opening modal:', property.name);
        // Set as active property
        propertyManager.setActiveProperty(property);

        // Ensure we're not in a closing state
        isPropertyModalOpen = false;
        isClosingPropertyModal = false;

        // Reset any DOM classes that might prevent opening
        const modalOverlay = document.querySelector('.property-modal-overlay');
        if (modalOverlay) {
          modalOverlay.classList.remove('closing', 'closing-by-navigation');
          modalOverlay.style.opacity = '';
          modalOverlay.style.visibility = '';
        }

        // Open the modal
        setTimeout(() => {
          openPropertyModal();
          // Clear the cache after successful restoration
          sessionStorage.removeItem('propertyModalCache');
        }, 50);

        return true;
      } else {
        console.warn('Property not found for ID:', cache.propertyId);
        sessionStorage.removeItem('propertyModalCache');
        return false;
      }
    };

    // Attempt immediate restoration if properties are loaded
    if (propertyManager.properties && propertyManager.properties.length > 0) {
      return openCachedModal();
    } else {
      // Wait for properties to load with a more reliable approach
      console.log('Waiting for properties to load before restoring modal');

      let attempts = 0;
      const maxAttempts = 50; // 5 seconds max (100ms intervals)

      const checkInterval = setInterval(() => {
        attempts++;

        if (
          propertyManager.properties &&
          propertyManager.properties.length > 0
        ) {
          clearInterval(checkInterval);
          openCachedModal();
        } else if (attempts >= maxAttempts) {
          console.warn('Gave up waiting for properties to load');
          clearInterval(checkInterval);
          sessionStorage.removeItem('propertyModalCache');
        }
      }, 100);

      return true; // Indicate we're attempting restoration
    }
  } catch (error) {
    console.warn('Error restoring cached state:', error);
    sessionStorage.removeItem('propertyModalCache');
    return false;
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  // Setup resize handler
  window.addEventListener('resize', debounce(adjustDetailValueFontSizes, 100));

  // Override animation function to adjust sizes after animation
  if (typeof gsap !== 'undefined') {
    const originalOpenAnimation = window.openPropertyModalAnimation;
    window.openPropertyModalAnimation = function () {
      document.body.style.overflow = 'hidden';
      modalTimeline.play(0).eventCallback('onComplete', () => {
        setTimeout(adjustDetailValueFontSizes, 50);
      });
    };
  }

  // Initialize modal
  initializePropertyModal();

  // Check if URL contains a property hash on page load
  if (location.hash && location.hash.startsWith('#property-')) {
    const propertyId = location.hash.replace('#property-', '');

    // Remove the hash from URL without triggering page reload
    history.replaceState(
      null,
      document.title,
      window.location.pathname + window.location.search
    );

    // Fix: Check if getPropertyById exists, otherwise use alternative method
    if (typeof propertyManager.getPropertyById === 'function') {
      const property = propertyManager.getPropertyById(propertyId);
      if (property) {
        propertyManager.setActiveProperty(property);
        // Small delay to ensure DOM is fully ready
        setTimeout(() => {
          openPropertyModal();
        }, 100);
      }
    } else {
      // Fallback: Try to find property by ID in the properties list
      const property = propertyManager.properties?.find(
        (p) => p.id === propertyId || p.slug === propertyId
      );
      if (property) {
        propertyManager.setActiveProperty(property);
        setTimeout(() => {
          openPropertyModal();
        }, 100);
      }
    }
  }

  // Restore cached state if available
  restoreCachedState();

  // Add visibility change listener to restore state when page becomes visible
  document.addEventListener('visibilitychange', () => {
    // Only try to restore when page becomes visible again
    if (document.visibilityState === 'visible') {
      console.log(
        'Page visibility changed to visible, checking for cached state'
      );

      // Don't restore if modal is already open
      const modalOverlay = document.querySelector('.property-modal-overlay');
      if (modalOverlay && modalOverlay.classList.contains('active')) {
        console.log('Modal already open, skipping restoration');
        return;
      }

      // Attempt to restore cached state
      restoreCachedState(true);
    }
  });
});

// Expose functions globally for external access
window.showPropertyModal = openPropertyModal;
window.changeCarouselSlide = showCarouselSlide; // Updated to use imported function
window.closePropertyModal = closePropertyModal; // Expose for external access

// Enhanced popstate event handler
window.addEventListener('popstate', (event) => {
  const modalOverlay = document.querySelector('.property-modal-overlay');

  // Handle modal closing if it's open
  if (modalOverlay && modalOverlay.classList.contains('active')) {
    console.log('Modal open during popstate, closing it');
    closePropertyModal(false, true); // Close without updating history, mark as navigation-triggered
  }
  // Check for cached state when navigating back to the page
  else {
    console.log('Checking for cached modal state during popstate');
    setTimeout(() => restoreCachedState(true), 50);
  }
});

// Add CSS to head for immediate hiding on navigation
(function () {
  const style = document.createElement('style');
  style.textContent = `
    .property-modal-overlay.closing-by-navigation {
      opacity: 0 !important;
      visibility: hidden !important;
      transition: none !important;
    }
    .property-modal-overlay.closing-by-navigation .property-modal {
      transition: none !important;
    }
    
    /* Style for the close button with active state */
    .property-modal-close {
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    
    .property-modal-close:hover {
      transform: scale(1.1);
    }
    
    .property-modal-close:active,
    .property-modal-close.clicked {
      transform: scale(0.95);
      opacity: 0.8;
    }
    
    /* Faster transition for closing */
    .property-modal-overlay.closing .property-modal {
      transition: transform 0.25s ease, opacity 0.25s ease;
    }
  `;
  document.head.appendChild(style);
})();

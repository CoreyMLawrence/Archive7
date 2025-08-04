/**
 * @fileoverview Property Modal Animations - handles GSAP-based animations for the property modal
 * Uses performance optimized GSAP with requestAnimationFrame for smooth animations
 */

// Import the map legend refresh function
import { refreshMapLegendScrollTrigger } from '../../map-legend.js';

// Export this variable so it can be accessed from property-modal.js
let modalTimeline;

/**
 * Setup GSAP animations for the modal
 * @returns {Object} The GSAP timeline for the modal
 */
export function setupModalAnimations() {
  if (typeof gsap === 'undefined') return null;

  // Create timeline for modal animations (paused initially)
  modalTimeline = gsap.timeline({ paused: true });

  const modalOverlay = document.querySelector('.property-modal-overlay');
  const modalContent = document.querySelector('.property-modal');

  // Setup animation sequence
  modalTimeline
    .fromTo(
      modalOverlay,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: 'power2.out' }
    )
    .fromTo(
      modalContent,
      { y: 30, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.4)' },
      '-=0.1'
    );

  // Create global methods for map-ui.js to access
  window.openPropertyModalAnimation = function () {
    // Fix header width to prevent layout shift when scrollbar disappears
    const header =
      document.querySelector('header') ||
      document.querySelector('.site-header') ||
      document.querySelector('#header');

    if (header) {
      // Get current width before any changes
      const headerWidth = header.offsetWidth;
      // Set fixed width to prevent layout shift
      header.style.width = `${headerWidth}px`;
      // Store original width value if we need to revert specific styles
      header.dataset.originalWidth = headerWidth;
    }

    // Fix map container width to prevent layout shift when scrollbar disappears
    const mapContainer =
      document.querySelector('#map-container') ||
      document.querySelector('.map-container') ||
      document.querySelector('#map');

    if (mapContainer) {
      // Get current width before any changes
      const currentWidth = mapContainer.offsetWidth;
      // Set fixed width to prevent layout shift
      mapContainer.style.width = `${currentWidth}px`;
      // Store original width value if we need to revert specific styles
      mapContainer.dataset.originalWidth = currentWidth;
    }

    // Reset body scroll
    document.body.style.overflow = 'hidden';

    // Play the animation
    modalTimeline.play(0);

    // Refresh map legend ScrollTrigger after modal opens (layout shift)
    if (typeof refreshMapLegendScrollTrigger === 'function') {
      refreshMapLegendScrollTrigger();
    }
  };

  window.closePropertyModalAnimation = function () {
    // Make the close animation faster - 0.3s instead of the default
    modalTimeline
      .timeScale(1.5)
      .reverse()
      .eventCallback('onReverseComplete', () => {
        // Restore header width to auto/responsive behavior
        const header =
          document.querySelector('header') ||
          document.querySelector('.site-header') ||
          document.querySelector('#header');

        if (header) {
          header.style.width = '';
          delete header.dataset.originalWidth;
        }

        // Restore map container width to auto/responsive behavior
        const mapContainer =
          document.querySelector('#map-container') ||
          document.querySelector('.map-container') ||
          document.querySelector('#map');

        if (mapContainer) {
          mapContainer.style.width = '';
          delete mapContainer.dataset.originalWidth;
        }

        document.body.style.overflow = '';

        // Refresh map legend ScrollTrigger after modal closes (layout shift)
        if (typeof refreshMapLegendScrollTrigger === 'function') {
          refreshMapLegendScrollTrigger();
        }
      });
  };

  return modalTimeline;
}

/**
 * Add immediate visual feedback when closing the modal
 * @param {HTMLElement} modalContent - The modal content element
 */
export function animateModalClosingFeedback(modalContent) {
  if (modalContent && window.gsap) {
    gsap.to(modalContent, {
      opacity: 0.8,
      scale: 0.97,
      duration: 0.15,
      ease: 'power2.out',
    });
  }
}

// Export the timeline so it can be accessed from property-modal.js
export { modalTimeline };

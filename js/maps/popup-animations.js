/**
 * @fileoverview Property Popup Animations - iOS-inspired animation system
 * Uses GSAP optimized for performance with hardware acceleration and requestAnimationFrame
 */

// Import the necessary modules
import { propertyManager } from './property-service.js';
import { openPropertyModal } from './property-modal.js';

// Cache for animations to avoid recreating them
const animationCache = new Map();
let isInitialized = false;

/**
 * Initialize popup animations and optimize GSAP settings
 * Call this once on page load to set up global optimization settings
 */
export function initPopupAnimations() {
  if (isInitialized) return;

  // Register GSAP plugins if available
  if (typeof gsap !== 'undefined') {
    // Force hardware acceleration where possible
    gsap.config({
      force3D: true,
      autoSleep: 60,
      nullTargetWarn: false,
    });

    console.log('✓ Popup animations initialized with GSAP optimization');
    isInitialized = true;
  } else {
    console.warn(
      'GSAP not loaded. Popup animations will fall back to CSS transitions.'
    );
  }

  // Watch for InfoWindow DOM ready events
  if (typeof google !== 'undefined' && google.maps) {
    // Add a global listener for InfoWindow domready events
    document.addEventListener('infoWindowReady', handleInfoWindowReady);
  }
}

/**
 * Handles animation setup when an InfoWindow is ready
 * @param {CustomEvent} event - The event containing InfoWindow data
 */
function handleInfoWindowReady(event) {
  if (!event.detail || !event.detail.infoWindow) return;

  const infoWindow = event.detail.infoWindow;
  const popupElement = document.querySelector('.property-popup');

  if (!popupElement) return;

  // Apply entrance animation
  animatePopupEntrance(popupElement);

  // Set up button hover effects
  setupButtonAnimations(popupElement);
}

/**
 * Animate popup entrance with subtle iOS-like spring effect
 * @param {HTMLElement} popupElement - The popup container element
 */
function animatePopupEntrance(popupElement) {
  if (typeof gsap === 'undefined') return;

  // Set initial state
  gsap.set(popupElement, {
    y: 20,
    opacity: 0,
    scale: 0.95,
    transformOrigin: '50% 100%',
    force3D: true,
    willChange: 'transform, opacity',
  });

  // Create the timeline if not cached
  if (!animationCache.has('popupEntrance')) {
    const timeline = gsap.timeline({ paused: true });

    // Animate with iOS spring-like bounce effect
    timeline.to(popupElement, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.5,
      ease: 'back.out(1.7)',
      force3D: true,
      clearProps: 'willChange',
    });

    animationCache.set('popupEntrance', timeline);
  }

  // Play the animation
  const timeline = animationCache.get('popupEntrance');
  timeline.play(0);
}

/**
 * Setup interactive animations for popup buttons
 * @param {HTMLElement} popupElement - The popup container element
 */
function setupButtonAnimations(popupElement) {
  if (typeof gsap === 'undefined') return;

  const buttons = popupElement.querySelectorAll('.popup-btn');

  buttons.forEach((button) => {
    // Create hover-in animation
    const enterAnimation = gsap.to(button, {
      y: -2,
      scale: 1.03,
      duration: 0.2,
      ease: 'power2.out',
      paused: true,
      force3D: true,
    });

    // Create hover-out animation
    const leaveAnimation = gsap.to(button, {
      y: 0,
      scale: 1,
      duration: 0.2,
      ease: 'power2.out',
      paused: true,
      force3D: true,
    });

    // Button icon animation
    const buttonIcon = button.querySelector('svg');
    if (buttonIcon && button.classList.contains('popup-btn-primary')) {
      const iconAnimation = gsap.to(buttonIcon, {
        x: 3,
        duration: 0.2,
        ease: 'power2.out',
        paused: true,
      });

      // Add event listeners
      button.addEventListener('mouseenter', () => {
        enterAnimation.play();
        iconAnimation.play();
      });

      button.addEventListener('mouseleave', () => {
        leaveAnimation.play();
        iconAnimation.reverse();
      });
    } else {
      // Add event listeners for buttons without icons
      button.addEventListener('mouseenter', () => enterAnimation.play());
      button.addEventListener('mouseleave', () => leaveAnimation.play());

      // Add click handler for secondary buttons (More Info)
      if (button.classList.contains('popup-btn-secondary')) {
        button.addEventListener('click', () => {
          // Visual feedback on click
          gsap.to(button, {
            scale: 0.95,
            duration: 0.1,
            onComplete: () => {
              gsap.to(button, { scale: 1, duration: 0.1 });
            },
          });

          // Get property ID from button's data attribute
          const propertyId = button.dataset.propertyId;

          // Debug: Log the property ID to see if it's being found
          console.log('Property ID from button:', propertyId);

          // Set active property in propertyManager
          propertyManager.setActiveProperty(propertyId);

          // Open the property modal (exactly like clicking the marker)
          openPropertyModal();

          // Log confirmation that click handler ran
          console.log('More info button clicked, opening modal');
        });
      }
    }
  });
}

/**
 * Add bounce effect to a popup when it opens
 * @param {HTMLElement} element - The DOM element to animate
 */
export function bouncePopup(element) {
  if (typeof gsap === 'undefined' || !element) return;

  // Layer promotion for smoother animation
  gsap.set(element, { force3D: true, willChange: 'transform' });

  // Short bounce animation
  gsap.fromTo(
    element,
    { scale: 0.95, y: 5 },
    {
      scale: 1,
      y: 0,
      duration: 0.4,
      ease: 'back.out(1.5)',
      clearProps: 'willChange',
      onComplete: () => gsap.set(element, { clearProps: 'all' }),
    }
  );
}

/**
 * Custom animation for the close button
 * @param {HTMLElement} closeButton - The close button element
 */
export function animateCloseButton(closeButton) {
  if (typeof gsap === 'undefined' || !closeButton) return;

  // Rotate the X cross when closing
  gsap.to(closeButton, {
    rotation: 90,
    duration: 0.3,
    ease: 'back.in(1.5)',
  });
}

/**
 * Animate popup exit with fade and scale
 * @param {HTMLElement} popupElement - The popup container element
 * @returns {Promise} A promise that resolves when animation completes
 */
export function animatePopupExit(popupElement) {
  return new Promise((resolve) => {
    if (typeof gsap === 'undefined' || !popupElement) {
      resolve();
      return;
    }

    // Animate out
    gsap.to(popupElement, {
      y: 10,
      opacity: 0,
      scale: 0.95,
      duration: 0.25,
      ease: 'power2.in',
      force3D: true,
      onComplete: resolve,
    });
  });
}

// Auto-initialize on script load when document is ready
if (
  document.readyState === 'complete' ||
  document.readyState === 'interactive'
) {
  initPopupAnimations();
} else {
  document.addEventListener('DOMContentLoaded', initPopupAnimations);
}

// Export a function to manually fire animation on any popup element
export function animateElement(element, animationType) {
  if (!element) return;

  switch (animationType) {
    case 'entrance':
      animatePopupEntrance(element);
      break;
    case 'bounce':
      bouncePopup(element);
      break;
    case 'exit':
      return animatePopupExit(element);
    default:
      console.warn('Unknown animation type:', animationType);
  }
}

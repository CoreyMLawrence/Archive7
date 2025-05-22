/**
 * @fileoverview Main entry point for the map, initiates loading of the map system
 */

// Import the map initialization module
import './maps/map-init.js';
// Import carousel modules
import './maps/modal/property-modal-carousel.js';
import { initFullscreenCarousel } from './maps/modal/carousel-fullscreen.js';

// Import popup animation system for better iOS-style experience
import {
  initPopupAnimations,
  animateElement,
  animatePopupExit,
  bouncePopup,
  animateCloseButton,
} from './maps/popup-animations.js';

// Expose animation functions to window for use by Google Maps callback events
window.animateElement = animateElement;
window.animatePopupExit = animatePopupExit;
window.bouncePopup = bouncePopup;
window.animateCloseButton = animateCloseButton;

// Initialize popup animations and fullscreen functionality when the page loads
document.addEventListener('DOMContentLoaded', () => {
  // Initialize animation system
  initPopupAnimations();
  // Initialize fullscreen functionality
  initFullscreenCarousel();
});

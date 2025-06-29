/**
 * Main accordion entry point
 * Imports and initializes all accordion and tab components
 */

import {
  recalculateAllContentHeights,
  handleResponsiveAccordion,
  animationManager,
} from './accordion/helpers.js';
import { initAccordion } from './accordion/accordion-component.js';
import { initTabsCore } from './accordion/tabs-core.js';
import { initTabsContent } from './accordion/tabs-content.js';

document.addEventListener('DOMContentLoaded', function () {
  // Initialize accordion components
  initAccordion();

  // Initialize tabs components
  initTabsCore();
  initTabsContent();

  // Initialize responsive layout
  handleResponsiveAccordion();

  // Handle window resize events for global recalculation
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Kill all animations during resize to prevent conflicts
      animationManager.killAllAnimations();
      
      // Recalculate heights and handle responsive changes
      recalculateAllContentHeights();
      handleResponsiveAccordion();
    }, 150);
  });
});

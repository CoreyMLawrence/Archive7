/**
 * Main accordion entry point
 * Imports and initializes all accordion and tab components
 */

import {
  recalculateAllContentHeights,
  handleResponsiveAccordion,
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
  window.addEventListener('resize', () => {
    recalculateAllContentHeights();
    handleResponsiveAccordion();
  });
});

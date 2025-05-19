/**
 * Contact Section JavaScript - Main Coordinator Module
 * Apple iOS-inspired animations and audience-specific behavior
 * Created for Ashton Gray Development - 2025
 */

import { ensureButtonsVisible } from './contact-visibility.js';
import { initContactAnimations } from './contact-animations.js';
import { setupAudienceTabs } from './contact-tabs.js';
import { setupFormValidation } from './contact-validation.js';
import { setupAltContactMethods } from './contact-methods.js';
import { handleFormSubmit } from './contact-submission.js'; // Explicit import to ensure availability
import { setupFormSync } from './form-sync.js'; // Import form synchronization module

// Make handleFormSubmit globally available as a fallback
window.handleFormSubmit = handleFormSubmit;

document.addEventListener('DOMContentLoaded', function () {
  // Initialize GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  // DOM elements
  const contactSection = document.querySelector('.contact-section');
  if (!contactSection) return;

  // Shared DOM elements that will be used across modules
  const sharedElements = {
    contactSection: contactSection,
    audienceTabs: document.querySelectorAll('.audience-tab'),
    audienceIndicator: document.querySelector('.audience-indicator'),
    audienceContents: document.querySelectorAll('.audience-specific'),
    contactForms: document.querySelectorAll('.contact-form-element'),
    scheduleButtons: document.querySelectorAll('.schedule-btn'),
  };

  // Initialize all modules with shared elements
  ensureButtonsVisible(sharedElements);
  initContactAnimations(sharedElements);
  setupAudienceTabs(sharedElements);
  setupFormValidation(sharedElements);
  setupAltContactMethods(sharedElements);
  setupFormSync(); // Initialize form synchronization

  // Ensure all buttons are visible on page load
  setTimeout(() => {
    document.querySelectorAll('.form-submit').forEach((btn) => {
      btn.style.visibility = 'visible';
      btn.style.display = 'inline-flex';
    });
  }, 500); // Small delay to ensure DOM is ready

  // Global resize handler
  window.addEventListener('resize', () => {
    // Update audience tab indicator
    const activeTab = document.querySelector('.audience-tab.active');
    if (activeTab && sharedElements.audienceIndicator) {
      // Access updateIndicator from the window object where it was exported
      if (window.updateIndicator) {
        window.updateIndicator(activeTab);
      }
    }
  });
});

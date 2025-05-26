/**
 * Contact Section JavaScript - Main Coordinator Module
 * Apple iOS-inspired animations and audience-specific behavior
 * Created for Ashton Gray Development - 2025
 */

import {
  setupFormValidation,
  showSuccessIndicator,
} from './contact-validation.js';
import { setupAudienceTabs } from './contact-tabs.js';
import { initContactAnimations } from './contact-animations.js';
import { setupAltContactMethods } from './contact-methods.js';
import { ensureButtonsVisible } from './contact-visibility.js';

// Main init function for contact functionality
document.addEventListener('DOMContentLoaded', function () {
  // DOM elements used across modules
  const elements = {
    contactSection: document.querySelector('.contact-section'),
    contactForms: document.querySelectorAll('.contact-form-element'),
    audienceTabs: document.querySelectorAll('.audience-tab'),
    audienceIndicator: document.querySelector('.audience-indicator'),
    audienceContents: document.querySelectorAll('.audience-specific'),
    scheduleButtons: document.querySelectorAll('.schedule-meeting'),
    formStatusMessages: document.querySelectorAll('.form-status'),
  };

  // Initialize modules
  setupFormValidation(elements);
  setupAudienceTabs(elements);
  initContactAnimations(elements);
  setupAltContactMethods(elements);

  // Ensure buttons are visible after everything is initialized
  setTimeout(() => ensureButtonsVisible(elements), 1000);

  // Check all input fields and show success indicators for filled fields
  setTimeout(() => {
    document.querySelectorAll('.form-input').forEach((input) => {
      if (
        input.value &&
        input.value.trim().length > 0 &&
        input.tagName.toLowerCase() !== 'textarea'
      ) {
        // Show success indicator for pre-filled fields
        showSuccessIndicator(input);
      }
    });
  }, 1500);

  // Add additional checks when switching forms or when fields get focus/blur
  document.querySelectorAll('.audience-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      // After tab change animation completes, check all fields in the new form
      setTimeout(() => {
        const activeForm = document.querySelector(
          '.audience-specific.active form'
        );
        if (activeForm) {
          activeForm.querySelectorAll('.form-input').forEach((input) => {
            if (
              input.value &&
              input.value.trim().length > 0 &&
              input.tagName.toLowerCase() !== 'textarea'
            ) {
              showSuccessIndicator(input);
            }
          });
        }
      }, 800); // Delay to let the tab change animation complete
    });
  });
});

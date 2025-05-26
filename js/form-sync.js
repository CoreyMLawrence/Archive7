/**
 * Form Synchronization Module
 * Keeps form data in sync across different audience tabs
 */

import {
  updateFormValidity,
  showSuccessIndicator,
  validateEmail,
} from './contact-validation.js';

/**
 * Form Sync Module
 * Handles synchronization between form fields and maintains balanced layout
 */

/**
 * Set up form field synchronization and layout management
 */
export function setupFormSync() {
  // Handle responsive layout for the name fields
  updateNameFieldsLayout();

  // Update on window resize
  window.addEventListener('resize', updateNameFieldsLayout);

  // Initialize focus/blur events for name fields
  initNameFieldEvents();
}

/**
 * Update the layout of the name fields based on screen size
 */
function updateNameFieldsLayout() {
  const nameRowContainers = document.querySelectorAll('.name-row-container');

  nameRowContainers.forEach((container) => {
    const formRow = container.closest('.form-row');
    const windowWidth = window.innerWidth;

    // For smaller screens, stack the fields vertically
    if (windowWidth < 768) {
      container.classList.add('stacked');
      formRow?.classList.add('stacked');
    } else {
      container.classList.remove('stacked');
      formRow?.classList.remove('stacked');
    }
  });
}

/**
 * Initialize events for the name fields to maintain consistent behavior
 */
function initNameFieldEvents() {
  // Handle tab navigation between first and last name fields
  const firstNameFields = document.querySelectorAll('[data-type="first-name"]');

  firstNameFields.forEach((field) => {
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        const lastNameField = field
          .closest('.name-row-container')
          ?.querySelector('[data-type="last-name"]');

        if (lastNameField) {
          e.preventDefault();
          lastNameField.focus();
        }
      }
    });
  });

  // Set proper tab indexes for form flow
  document.querySelectorAll('.name-row-container').forEach((container) => {
    const firstNameField = container.querySelector('[data-type="first-name"]');
    const lastNameField = container.querySelector('[data-type="last-name"]');

    if (firstNameField && lastNameField) {
      const baseTabIndex = parseInt(
        firstNameField.getAttribute('tabindex') || '0'
      );
      lastNameField.setAttribute('tabindex', (baseTabIndex + 1).toString());
    }
  });

  // Pre-select a default state for testing in development (remove in production)
  if (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  ) {
    document.querySelectorAll('select[data-type="state"]').forEach((select) => {
      if (!select.value) {
        select.value = 'OK'; // Default to Oklahoma for testing
      }
    });
  }
}

/**
 * Helper function to adjust state field width when used alongside split name fields
 * This function is no longer called by default as state is a select.
 * Kept for potential future use with other compact input fields.
 */
function adjustStateFieldWidth() {
  const stateFields = document.querySelectorAll('input[data-type="state"]'); // Changed selector to input

  stateFields.forEach((field) => {
    // Add compact class to state field
    field.classList.add('compact-field');

    // Set placeholder to show it's for state abbreviation
    field.setAttribute('placeholder', 'State (TX)');

    // Limit input length to 2 characters for state abbreviation
    field.setAttribute('maxlength', '2');

    // Convert input to uppercase
    field.addEventListener('input', function () {
      this.value = this.value.toUpperCase();
    });
  });
}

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
 * Set up form data synchronization between audience tabs
 * This ensures users don't have to re-enter information when switching tabs
 */
export function setupFormSync() {
  // Store default messages for comparison
  const defaultMessages = {
    'realestate-message':
      "I'm interested in learning about medical space opportunities and real estate solutions.",
    'investor-message':
      'I am interested in healthcare real estate investment opportunities.',
    'tenant-rep-message':
      'I am seeking information about healthcare properties for my tenants.',
  };

  // Get all form inputs across all audience tabs
  const allInputs = document.querySelectorAll('.form-input');

  // Create storage object for form values
  const formData = {
    name: '',
    email: '',
    phone: '',
    company: '',
    messages: {},
  };

  // Map field IDs to common data categories
  const fieldMappings = {
    // Name fields
    'realestate-name': 'name',
    'investor-name': 'name',
    'rep-name': 'name',

    // Email fields
    'realestate-email': 'email',
    'investor-email': 'email',
    'rep-email': 'email',

    // Phone fields
    'realestate-phone': 'phone',
    'investor-phone': 'phone',
    'rep-phone': 'phone',

    // Company/State fields
    'realestate-company': 'company',
    'investor-company': 'company',
    'rep-company': 'company',

    // Message fields handled separately with their original IDs
    'realestate-message': 'realestate-message',
    'investor-message': 'investor-message',
    'tenant-rep-message': 'tenant-rep-message',
  };

  // Listen for tab switching events
  const audienceTabs = document.querySelectorAll('.audience-tab');
  audienceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      // Short delay to allow tab switching animation to complete
      setTimeout(() => {
        syncFormData();
        revalidateForms();
      }, 300);
    });
  });

  // Add input listeners to all form fields
  allInputs.forEach((input) => {
    const id = input.id;
    const isMessageField = input.tagName.toLowerCase() === 'textarea';

    // Add change and input listeners
    input.addEventListener('input', () => {
      // Handle regular fields
      if (!isMessageField && fieldMappings[id]) {
        formData[fieldMappings[id]] = input.value;
      }
      // Handle message fields - only store if changed from default
      else if (isMessageField) {
        // Store message values keyed by their ID
        const value = input.value.trim();
        const defaultValue = defaultMessages[id] || '';

        // Only save non-default messages
        if (value !== defaultValue) {
          formData.messages[id] = value;
        }
      }
    });

    // Also capture blur events
    input.addEventListener('blur', () => {
      // For non-message fields
      if (!isMessageField && fieldMappings[id]) {
        formData[fieldMappings[id]] = input.value;
      }
    });
  });

  /**
   * Synchronize form data between different audience tabs
   * Takes data from formData object and populates all corresponding fields
   */
  function syncFormData() {
    allInputs.forEach((input) => {
      const id = input.id;
      const isMessageField = input.tagName.toLowerCase() === 'textarea';

      // Handle regular fields - always sync these
      if (!isMessageField && fieldMappings[id]) {
        const dataKey = fieldMappings[id];
        if (formData[dataKey]) {
          input.value = formData[dataKey];
        }
      }
      // Handle message fields - only sync if custom message exists
      else if (isMessageField) {
        // Check if there's a custom message for any textarea
        const hasCustomMessage = Object.keys(formData.messages).length > 0;

        if (hasCustomMessage) {
          // If this specific field has a custom message, use it
          if (formData.messages[id]) {
            input.value = formData.messages[id];
          }
          // Otherwise, if we have a custom message for any field, use the first one
          else {
            const firstCustomMessage = Object.values(formData.messages)[0];
            if (firstCustomMessage) {
              input.value = firstCustomMessage;
            }
          }
        }
        // Otherwise keep the default message
      }
    });
  }

  /**
   * Re-run validation on forms after tab switch
   * This ensures success indicators appear for valid fields
   */
  function revalidateForms() {
    // Find the currently active form
    const activeAudience = document.querySelector('.audience-specific.active');
    if (!activeAudience) return;

    const activeForm = activeAudience.querySelector('.contact-form-element');
    if (!activeForm) return;

    // Update form validity state for button activation
    updateFormValidity(activeForm);

    // Re-display success indicators for valid fields in the active form
    const inputs = activeForm.querySelectorAll('.form-input');
    inputs.forEach((input) => {
      if (input.tagName.toLowerCase() === 'textarea') {
        return; // Skip textareas
      }

      // Only show success indicators for non-empty fields
      if (input.value) {
        let isValid = true;

        // Validate email fields
        if (input.type === 'email') {
          isValid = validateEmail(input.value);
        }

        // If the field is valid, show the success indicator
        if (isValid) {
          // Directly add success indicator
          showSuccessIndicator(input);
        }
      }
    });
  }
}

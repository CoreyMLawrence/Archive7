/**
 * Contact Validation Module
 * Handles form input validation and visual feedback
 */

// Import handleFormSubmit directly
import { handleFormSubmit } from './contact-submission.js';

// Export for use in other modules
export { handleFormSubmit };

/**
 * Set up form validation and visual feedback
 */
export function setupFormValidation(elements) {
  const { contactForms } = elements;

  // Add focus and blur effects to form inputs
  const formInputs = document.querySelectorAll('.form-input');
  const submitButtons = document.querySelectorAll('.form-submit');

  // Add honeypot field to each form for spam protection
  document.querySelectorAll('.contact-form-element').forEach((form) => {
    const honeypot = document.createElement('div');
    honeypot.className = 'form-row honeypot-field';
    honeypot.innerHTML = `
      <label class="form-label" for="website_${Math.random()
        .toString(36)
        .substring(7)}">Website (Leave blank)</label>
      <input type="text" class="form-input honeypot" name="website" tabindex="-1">
    `;
    form.appendChild(honeypot);

    // Add status message for screen readers
    const statusMessage = document.createElement('div');
    statusMessage.setAttribute('role', 'status');
    statusMessage.setAttribute('aria-live', 'polite');
    statusMessage.className = 'sr-only form-status';
    form.appendChild(statusMessage);

    // Update form validity on any input change
    form.addEventListener('input', () => updateFormValidity(form));
  });

  formInputs.forEach((input) => {
    // Focus effects with GSAP - remove glow and just change background
    input.addEventListener('focus', () => {
      // Use a uniform dark background without color-specific glow
      gsap.to(input, {
        borderColor: 'rgba(255, 255, 255, 0.2)',
        boxShadow: 'none',
        backgroundColor: 'rgba(30, 30, 30, 0.8)',
        duration: 0.2,
        ease: 'power2.out',
      });
    });

    // Enhanced blur effects with inline validation
    input.addEventListener('blur', () => {
      // Remove any existing success indicators before validation
      removeSuccessIndicator(input);

      // Only validate if the field is required or has a value
      const isRequired = input.hasAttribute('required');
      const isEmpty = !input.value.trim();

      if (isEmpty) {
        // Empty field styling
        gsap.to(input, {
          borderColor: isRequired
            ? 'rgba(255, 60, 60, 0.4)'
            : 'rgba(255, 255, 255, 0.1)',
          boxShadow: 'none',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          duration: 0.2,
          ease: 'power2.out',
        });

        // Show error message for required fields
        if (isRequired) {
          showFieldError(input, 'This field is required');

          // Subtle shake animation for the label (iOS-like feedback)
          const label = input.previousElementSibling;
          if (label && label.classList.contains('form-label')) {
            gsap.fromTo(
              label,
              { x: 0 },
              {
                x: [-3, 3, -2, 2, -1, 1, 0],
                duration: 0.5,
                ease: 'power2.out',
              }
            );
          }
        } else {
          // Clear any existing validation for non-required empty fields
          clearFieldError(input);
        }
      } else {
        // Specific validations for filled fields
        let isValid = true;
        let errorMessage = '';

        // Email validation
        if (input.type === 'email' && !validateEmail(input.value)) {
          isValid = false;
          errorMessage = 'Please enter a valid email address';
        }

        // Phone validation (if has phone attribute)
        if (
          input.getAttribute('data-type') === 'phone' &&
          !validatePhone(input.value)
        ) {
          isValid = false;
          errorMessage = 'Please enter a valid phone number';
        }

        // Name validation (updated for first and last name)
        if (
          (input.getAttribute('data-type') === 'first-name' ||
            input.getAttribute('data-type') === 'last-name') &&
          /[0-9]/.test(input.value)
        ) {
          isValid = false;
          errorMessage = 'Names should not contain numbers';
        }

        if (isValid) {
          // Success styling
          gsap.to(input, {
            borderColor: 'rgba(255, 255, 255, 0.15)',
            boxShadow: 'none',
            backgroundColor: 'rgba(40, 40, 40, 0.8)',
            duration: 0.2,
            ease: 'power2.out',
          });

          // Clear any existing error
          clearFieldError(input);

          // Optional: Show success indicator
          showSuccessIndicator(input);
        } else {
          // Error styling
          gsap.to(input, {
            borderColor: 'rgba(255, 60, 60, 0.4)',
            boxShadow: 'none',
            backgroundColor: 'rgba(40, 40, 40, 0.8)',
            duration: 0.2,
            ease: 'power2.out',
          });

          showFieldError(input, errorMessage);
        }
      }

      // Update form validity state
      const form = input.closest('.contact-form-element');
      if (form) updateFormValidity(form);
    });

    // Live validation (optional) as user types for instant feedback
    if (input.type === 'email' || input.getAttribute('data-type') === 'phone') {
      input.addEventListener(
        'input',
        debounce(function () {
          if (!input.value.trim()) return;

          let isValid = true;

          if (input.type === 'email') {
            // Simple early check for @ sign during typing
            isValid = input.value.includes('@');
          } else if (input.getAttribute('data-type') === 'phone') {
            // Basic digit check during typing
            isValid = /^[0-9\+\-\(\) ]+$/.test(input.value);
          }

          // Just subtle visual feedback during typing
          if (isValid) {
            gsap.to(input, {
              borderColor: 'rgba(80, 200, 120, 0.3)',
              duration: 0.2,
            });
          } else {
            gsap.to(input, {
              borderColor: 'rgba(255, 60, 60, 0.3)',
              duration: 0.2,
            });
          }
        }, 300)
      ); // Debounce to avoid too many checks
    }

    // Remove success indicator and validate on input change
    input.addEventListener('input', () => {
      // Remove any existing success indicators when field changes
      removeSuccessIndicator(input);

      // If field is empty, remove error state
      if (!input.value.trim()) {
        clearFieldError(input);
        input.classList.remove('error');
      } else if (input.tagName.toLowerCase() !== 'textarea') {
        // Show success indicator if field has content and passes basic validation
        let isValid = true;

        // Basic validation while typing
        if (input.type === 'email') {
          isValid = input.value.includes('@');
        } else if (input.getAttribute('data-type') === 'phone') {
          isValid = /^[0-9\+\-\(\) ]+$/.test(input.value);
        } else if (
          input.getAttribute('data-type') === 'first-name' ||
          input.getAttribute('data-type') === 'last-name'
        ) {
          isValid = !/[0-9]/.test(input.value);
        }

        if (isValid) {
          showSuccessIndicator(input);
        }
      }
    });
  });

  // Form submission - using imported function
  if (contactForms) {
    contactForms.forEach((form) => {
      form.addEventListener('submit', function (e) {
        // Prevent default form submission immediately
        e.preventDefault();
        e.stopPropagation();

        // Call the form submission handler with the captured event
        // Use setTimeout to ensure the default behavior is properly prevented first
        setTimeout(() => {
          handleFormSubmit(e);
        }, 0);

        // Explicitly return false to prevent form submission on all browsers
        return false;
      });

      // Initial form validity check
      updateFormValidity(form);
    });
  }
}

/**
 * Show error message for a field
 */
export function showFieldError(input, message) {
  const errorElement = input.nextElementSibling;
  if (errorElement && errorElement.classList.contains('form-error')) {
    errorElement.textContent = message;
    errorElement.classList.add('visible');
    errorElement.setAttribute('role', 'alert');
  }
}

/**
 * Clear error message for a field
 */
export function clearFieldError(input) {
  const errorElement = input.nextElementSibling;
  if (errorElement && errorElement.classList.contains('form-error')) {
    errorElement.classList.remove('visible');
    errorElement.removeAttribute('role');
  }
}

/**
 * Show success indicator for valid inputs with simplified positioning
 */
export function showSuccessIndicator(input) {
  // Skip success indicators for textareas unless they've been modified from default
  if (input.tagName.toLowerCase() === 'textarea') {
    // Default content for each audience type
    const defaultMessages = {
      realestate:
        "I'm interested one of your properties online and want to learn more.",
      investors:
        'I am a qualified investor able to discuss potential investment opportunities.',
    };

    // Get the audience type from the closest container
    const audienceContainer = input.closest('[data-audience]');
    if (audienceContainer) {
      const audienceType = audienceContainer.getAttribute('data-audience');
      const defaultMessage = defaultMessages[audienceType] || '';

      // Skip if content is the default message
      if (input.value === defaultMessage) {
        return;
      }
    } else {
      // If we can't determine the audience type, skip textareas
      return;
    }
  }

  // Remove any existing indicator first
  removeSuccessIndicator(input);

  // Get the immediate parent of the input to properly position the indicator
  const inputParent = input.parentNode;
  if (!inputParent) return;

  // Make sure the parent has position relative for absolute positioning to work
  if (window.getComputedStyle(inputParent).position !== 'relative') {
    inputParent.style.position = 'relative';
  }

  // Create the indicator element
  const indicator = document.createElement('span');
  indicator.className = 'success-indicator';
  indicator.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" fill="currentColor"/></svg>';

  // Position the indicator directly within the input's parent
  inputParent.appendChild(indicator);

  // Animate in the success indicator
  gsap.fromTo(
    indicator,
    { opacity: 0, scale: 0.8 },
    { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(1.7)' }
  );
}

/**
 * Remove success indicator with improved cleanup
 */
export function removeSuccessIndicator(input) {
  // Look for success indicators in the input's parent
  const parent = input.parentNode;
  if (!parent) return;

  // Remove any success indicators in this parent
  const indicators = parent.querySelectorAll('.success-indicator');
  indicators.forEach((indicator) => {
    indicator.remove();
  });

  // If the input is inside a positioning wrapper, unwrap it
  const grandparent = parent.parentNode;
  if (
    grandparent &&
    parent.style &&
    parent.style.position === 'relative' &&
    parent.childNodes.length === 1
  ) {
    grandparent.insertBefore(input, parent);
    grandparent.removeChild(parent);
  }
}

/**
 * Update form validity and button state
 */
export function updateFormValidity(form) {
  const requiredFields = form.querySelectorAll('[required]');
  const honeypot = form.querySelector('.honeypot');
  const submitBtn = form.querySelector('.form-submit');

  // Check if honeypot is filled (spam detection)
  if (honeypot && honeypot.value) {
    // Don't enable the form if honeypot is filled
    gsap.to(submitBtn, { opacity: 0.4, duration: 0.3 });
    submitBtn.disabled = true;
    return;
  }

  // Check if all required fields are valid
  let isValid = true;

  requiredFields.forEach((field) => {
    if (!field.value.trim()) {
      isValid = false;
    } else if (field.type === 'email' && !validateEmail(field.value)) {
      isValid = false;
    } else if (
      field.getAttribute('data-type') === 'phone' &&
      !validatePhone(field.value)
    ) {
      isValid = false;
    } else if (
      (field.getAttribute('data-type') === 'first-name' ||
        field.getAttribute('data-type') === 'last-name') &&
      /[0-9]/.test(field.value)
    ) {
      isValid = false;
    } else if (
      field.tagName.toLowerCase() !== 'textarea' ||
      isTextareaModified(field)
    ) {
      // Only show success indicator for non-textarea fields or modified textareas
      showSuccessIndicator(field);
    }
  });

  // Update submit button state
  if (isValid) {
    gsap.to(submitBtn, {
      opacity: 1,
      scale: 1,
      duration: 0.3,
      ease: 'power2.out',
    });
    submitBtn.disabled = false;
  } else {
    gsap.to(submitBtn, {
      opacity: 0.6,
      scale: 0.98,
      duration: 0.3,
      ease: 'power2.out',
    });
    submitBtn.disabled = false; // Don't disable to allow showing errors
  }
}

/**
 * Phone number validation
 */
export function validatePhone(phone) {
  // Allow various formats but require at least 10 digits
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 10;
}

/**
 * Email validation helper function
 */
export function validateEmail(email) {
  const re =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
}

/**
 * Debounce helper function
 */
export function debounce(func, wait) {
  let timeout;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}

/**
 * Check if textarea content has been modified from default content
 */
function isTextareaModified(textarea) {
  // Default content for each audience type
  const defaultMessages = {
    realestate:
      "I'm interested one of your properties online and want to learn more.",
    investors:
      'I am a qualified investor able to discuss potential investment opportunities.',
  };

  // Get the audience type from the closest container
  const audienceContainer = textarea.closest('[data-audience]');
  if (audienceContainer) {
    const audienceType = audienceContainer.getAttribute('data-audience');
    const defaultMessage = defaultMessages[audienceType] || '';

    // Return true if content differs from default
    return textarea.value !== defaultMessage;
  }

  // If we can't determine audience type, assume it's modified
  return true;
}

/**
 * Contact Submission Module
 * Handles form submission, validation, and success states
 */

import { validateEmail, showFieldError } from './contact-validation.js';

// Formspree endpoint
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xwpbeelw'; //ASHTON GRAY - Main
// const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mwpoaqjy'; //PERSONAL FOR TESTING

/**
 * Handle form submission with validation and animations
 */
export function handleFormSubmit(e) {
  // Ensure we have a valid event object
  if (!e) {
    console.error('No event provided to handleFormSubmit');
    return;
  }

  // Always prevent default form submission behavior
  if (e.preventDefault) {
    e.preventDefault();
  }

  // Get the form element - check both target and currentTarget for cross-browser support
  const form =
    e.target instanceof HTMLFormElement
      ? e.target
      : e.currentTarget instanceof HTMLFormElement
        ? e.currentTarget
        : null;

  if (!form) {
    console.error('No valid form found in submission event');
    return;
  }

  // Safely determine audience type with fallbacks
  let audienceType = 'realestate'; // Default to realestate (formerly providers)

  // Get the audience type from the closest container with data-audience
  const audienceContainer = form.closest('[data-audience]');
  if (audienceContainer && audienceContainer.getAttribute('data-audience')) {
    audienceType = audienceContainer.getAttribute('data-audience');
  } else {
    // Try to get audience from the active tab as fallback
    const activeTab = document.querySelector('.audience-tab.active');
    if (activeTab && activeTab.getAttribute('data-audience')) {
      audienceType = activeTab.getAttribute('data-audience');
    }
  }

  // Check if honeypot is filled (spam detection)
  const honeypot = form.querySelector('.honeypot');
  if (honeypot && honeypot.value) {
    return;
  }

  // Enhanced form validation with better visual feedback
  let isValid = true;
  const requiredFields = form.querySelectorAll('[required]');
  let firstInvalidField = null;

  requiredFields.forEach((field) => {
    const errorElement = field.nextElementSibling;

    if (!field.value.trim()) {
      isValid = false;
      field.classList.add('error');

      if (!firstInvalidField) firstInvalidField = field;

      if (errorElement && errorElement.classList.contains('form-error')) {
        errorElement.textContent = 'This field is required';
        errorElement.classList.add('visible');
        errorElement.setAttribute('role', 'alert');
      }

      // Error shake animation
      gsap.fromTo(
        field,
        { x: 0, borderColor: 'rgba(255, 60, 60, 0.2)' },
        {
          x: [-5, 5, -3, 3, -2, 2, 0],
          borderColor: 'rgba(255, 60, 60, 0.6)',
          duration: 0.5,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(field, {
              borderColor: 'rgba(255, 60, 60, 0.4)',
              duration: 0.3,
            });
          },
        }
      );
    } else if (field.type === 'email' && !validateEmail(field.value)) {
      isValid = false;
      field.classList.add('error');

      if (!firstInvalidField) firstInvalidField = field;

      if (errorElement && errorElement.classList.contains('form-error')) {
        errorElement.textContent = 'Please enter a valid email address';
        errorElement.classList.add('visible');
        errorElement.setAttribute('role', 'alert');
      }
    } else {
      field.classList.remove('error');
      if (errorElement && errorElement.classList.contains('form-error')) {
        errorElement.classList.remove('visible');
        errorElement.removeAttribute('role');
      }
    }
  });

  if (!isValid && firstInvalidField) {
    // Scroll to the first invalid field
    firstInvalidField.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    setTimeout(() => firstInvalidField.focus(), 500);
    return;
  }

  // Form is valid, proceed with submission
  const submitButton = form.querySelector('.form-submit');
  if (!submitButton) {
    console.error('Submit button not found');
    return;
  }

  // Save original button text
  const buttonText = submitButton.innerHTML;
  submitButton.disabled = true;

  // Determine button animation based on audience type
  let loadingColor;
  if (audienceType === 'realestate') {
    loadingColor = 'rgba(66, 133, 244, 0.7)'; // Changed from rgba(17, 196, 212, 0.7) - Blue treatment for Real Estate
  } else if (audienceType === 'investors') {
    loadingColor = 'rgba(80, 200, 120, 0.7)'; // Green treatment for Investors
  }

  // Animate button to loading state
  gsap.to(submitButton, {
    backgroundColor: loadingColor,
    duration: 0.3,
    ease: 'power2.out',
  });

  // Show loading indicator
  submitButton.innerHTML =
    '<i class="fas fa-circle-notch fa-spin" style="margin-right: 8px;"></i> Sending...';

  // Update status for screen readers
  const statusEl = form.querySelector('.form-status');
  if (statusEl) {
    statusEl.textContent = 'Form submitting, please wait...';
  }

  // Create FormData object manually to ensure all fields are properly named
  const formData = new FormData();

  // Process all input fields with proper naming first using numbered prefixes for ordering
  form.querySelectorAll('input, textarea, select').forEach((field) => {
    if (field.classList.contains('honeypot')) return; // Skip honeypot fields

    // Get field ID and determine proper field name for Formspree
    const fieldId = field.id;
    let fieldName = '';
    let fieldNumber = '';

    // Map of field IDs to human-readable field names for Formspree with numbered prefixes
    const fieldNameMap = {
      // Real Estate form fields
      'realestate-first-name': '01. First Name',
      'realestate-last-name': '02. Last Name',
      'realestate-email': '03. Email',
      'realestate-phone': '04. Phone',
      'realestate-state': '05. State',
      'realestate-message': '06. Message',
      // Investor form fields
      'investor-first-name': '01. First Name',
      'investor-last-name': '02. Last Name',
      'investor-email': '03. Email',
      'investor-phone': '04. Phone',
      'investor-state': '05. State',
      'investor-message': '06. Message',
      // Rep form fields
      'rep-first-name': '01. First Name',
      'rep-last-name': '02. Last Name',
      'rep-email': '03. Email',
      'rep-phone': '04. Phone',
      'rep-company': '05. Company',
      'tenant-rep-message': '06. Message',
    };

    if (fieldId && fieldNameMap[fieldId]) {
      // Use the mapped name if available
      fieldName = fieldNameMap[fieldId];
    } else if (fieldId) {
      // Fallback to extracting from ID with numbered prefix
      const parts = fieldId.split('-');
      if (parts.length > 1) {
        fieldName = parts.slice(1).join(' '); // Get all parts after the first one
        fieldName = `07. ${fieldName}`; // Add numbered prefix for other fields
      } else {
        fieldName = `07. ${fieldId}`; // Use the whole ID if no dash
      }
    }

    // Skip empty fields that aren't required
    if (!field.hasAttribute('required') && !field.value.trim()) {
      return;
    }

    // Append the value to the FormData
    if (fieldName) {
      formData.append(fieldName, field.value);
    }
  });

  // Add audience type as additional data with proper capitalization
  formData.append('08. Audience Type', audienceType);

  // Add user metrics report at the end
  if (typeof getUserMetricsReport === 'function') {
    try {
      const metricsReport = getUserMetricsReport();
      formData.append('09. User Activity Report', metricsReport);
    } catch (error) {
      console.warn('Failed to generate user metrics report:', error);
    }
  }

  // Log form data being sent (for debugging)
  // console.log('Submitting form data to Formspree:');
  // for (let [key, value] of formData.entries()) {
  //   console.log(`${key}: ${value}`);
  // }

  // Submit to Formspree
  fetch(FORMSPREE_ENDPOINT, {
    method: 'POST',
    body: formData,
    headers: {
      Accept: 'application/json',
    },
  })
    .then((response) => {
      if (response.ok) {
        // Find thank you message in the current audience container
        const formParent = form.closest('.audience-specific');
        let thankYouMessage;

        if (formParent) {
          thankYouMessage = formParent.querySelector('.thank-you-message');
        }

        if (!thankYouMessage) {
          // Try to find any thank you message as a fallback
          thankYouMessage = document.querySelector('.thank-you-message');
        }

        if (!thankYouMessage) {
          console.error('Thank you message not found');
          submitButton.innerHTML = buttonText;
          submitButton.disabled = false;
          return;
        }

        // Hide form and show thank you message
        gsap.to(form, {
          opacity: 0,
          scale: 0.96,
          y: -10,
          duration: 0.4,
          ease: 'power3.out',
          onComplete: () => {
            form.style.display = 'none';
            thankYouMessage.style.display = 'block';

            // Animate thank you message appearance
            gsap.from(thankYouMessage, {
              opacity: 0,
              scale: 0.95,
              y: 20,
              duration: 0.5,
              ease: 'back.out(1.7)',
            });

            // Update status for screen readers
            if (statusEl) {
              statusEl.textContent = 'Form submitted successfully. Thank you!';
            }

            // Reset form fields for when it's shown again
            form.reset();

            // Clear any visible error messages
            if (statusEl) {
              statusEl.textContent = '';
              statusEl.removeAttribute('role');
              statusEl.style.color = '';
              statusEl.classList.remove('visible');
            }

            // Reset default messages in textarea based on audience type
            const textarea = form.querySelector('textarea');
            if (textarea) {
              const defaultMessages = {
                realestate:
                  "I'm interested in learning about medical space opportunities and real estate solutions.",
                investors:
                  'Interested in healthcare real estate investment opportunities. Please provide information about your current projects and investment partnership options.',
              };

              if (audienceType in defaultMessages) {
                textarea.value = defaultMessages[audienceType];
              }
            }

            // Reset form state
            submitButton.innerHTML = buttonText;
            submitButton.disabled = false;
          },
        });
      } else {
        // Handle error from Formspree
        return response.json().then((data) => {
          let errorMessage = 'Oops! There was a problem submitting your form.';
          if (data.errors) {
            errorMessage = data.errors.map((error) => error.message).join(', ');
          }

          // Show error message
          if (statusEl) {
            statusEl.textContent = errorMessage;
            statusEl.setAttribute('role', 'alert');
            statusEl.style.color = 'rgba(255, 60, 60, 0.8)';
            statusEl.classList.add('visible');
          } else {
            console.error('Form submission error:', errorMessage);
            alert('Form submission error: ' + errorMessage);
          }

          // Reset button state
          submitButton.innerHTML = buttonText;
          submitButton.disabled = false;
        });
      }
    })
    .catch((error) => {
      console.error('Form submission error:', error);

      // Show error message
      if (statusEl) {
        statusEl.textContent =
          'Oops! There was a problem submitting your form. Please try again.';
        statusEl.setAttribute('role', 'alert');
        statusEl.style.color = 'rgba(255, 60, 60, 0.8)';
        statusEl.classList.add('visible');
      } else {
        alert('Form submission error. Please try again.');
      }

      // Reset button state
      submitButton.innerHTML = buttonText;
      submitButton.disabled = false;
    });
}

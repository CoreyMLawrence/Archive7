/**
 * Property Contact Modal JavaScript
 * Handles the contact form modal for property pages
 */

document.addEventListener('DOMContentLoaded', function () {
  initPropertyContactModal();

  // Check if contact modal should be opened via URL parameter
  checkAndOpenContactModal();
});

/**
 * Initialize the property contact modal functionality
 */
function initPropertyContactModal() {
  // Get DOM elements
  const contactModalTrigger = document.getElementById('contact-modal-trigger');
  const downloadBrochureBtn = document.getElementById('download-brochure-btn');
  const modalOverlay = document.getElementById(
    'property-contact-modal-overlay'
  );
  const modal = document.getElementById('property-contact-modal');
  const closeBtn = document.getElementById('property-contact-modal-close');
  const form = document.getElementById('property-contact-form');

  if (!modalOverlay || !modal) {
    console.error('Property contact modal elements not found');
    return;
  }

  /**
   * Open the modal with animation
   */
  function openModal() {
    // Reset modal state - show form and header, hide thank you message
    const form = document.getElementById('property-contact-form');
    const modalHeader = document.querySelector(
      '.property-contact-modal-header'
    );
    const thankYouMessage = document.querySelector('.thank-you-message');
    const submitButton = form?.querySelector('.form-submit');

    if (form) form.style.display = '';
    if (modalHeader) modalHeader.style.display = '';
    if (thankYouMessage) thankYouMessage.classList.remove('visible');

    // Reset submit button to original state
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send Message';
    }

    modalOverlay.style.display = 'flex';
    setTimeout(() => {
      modalOverlay.classList.add('active');
    }, 10);

    // Hide scrollbar using a CSS class
    document.body.classList.add('hide-scrollbar');
  }

  /**
   * Close the modal with animation
   */
  function closeModal() {
    modalOverlay.classList.remove('active');

    setTimeout(() => {
      modalOverlay.style.display = 'none';
      // Restore scrollbar
      document.body.classList.remove('hide-scrollbar');
    }, 350); // Match transition duration
  }

  // Make openModal available globally for URL parameter triggering
  window.openPropertyContactModal = openModal;

  // Open modal when Contact Us button is clicked
  if (contactModalTrigger) {
    contactModalTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    });
  }

  // Open modal after delay when Download Brochure button is clicked
  if (downloadBrochureBtn) {
    downloadBrochureBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const brochureUrl = e.target.getAttribute('data-brochure');

      // Download the brochure first
      if (brochureUrl && brochureUrl !== 'true' && brochureUrl !== '') {
        const link = document.createElement('a');
        link.href = brochureUrl;
        link.download = brochureUrl.split('/').pop();
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      // Open modal after 1000ms delay
      setTimeout(() => {
        openModal();
      }, 1000);
    });
  }

  // Close modal when close button is clicked
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      closeModal();
    });
  }

  // Close modal when clicking outside
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  // Handle form submission
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  // Initialize form validation
  setupFormValidation();

  /**
   * Open the modal with animation
   */
  function openModal() {
    // Reset modal state - show form and header, hide thank you message
    const form = document.getElementById('property-contact-form');
    const modalHeader = document.querySelector(
      '.property-contact-modal-header'
    );
    const thankYouMessage = document.querySelector('.thank-you-message');
    const submitButton = form?.querySelector('.form-submit');

    if (form) form.style.display = '';
    if (modalHeader) modalHeader.style.display = '';
    if (thankYouMessage) thankYouMessage.classList.remove('visible');

    // Reset submit button to original state
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send Message';
    }

    modalOverlay.style.display = 'flex';
    setTimeout(() => {
      modalOverlay.classList.add('active');
    }, 10);

    // Hide scrollbar using a CSS class
    document.body.classList.add('hide-scrollbar');
  }

  /**
   * Close the modal with animation
   */
  function closeModal() {
    modalOverlay.classList.remove('active');

    setTimeout(() => {
      modalOverlay.style.display = 'none';
      // Restore scrollbar
      document.body.classList.remove('hide-scrollbar');
    }, 350); // Match transition duration
  }
}

// Make the init function available globally
window.initPropertyContactModal = initPropertyContactModal;

/**
 * Set up form validation
 */
function setupFormValidation() {
  const formInputs = document.querySelectorAll(
    '#property-contact-form .form-input'
  );

  formInputs.forEach((input) => {
    // Check validation on blur
    input.addEventListener('blur', () => {
      validateField(input);
    });

    // Clear error on focus
    input.addEventListener('focus', () => {
      const errorElement = input.nextElementSibling;
      if (errorElement && errorElement.classList.contains('form-error')) {
        errorElement.classList.remove('visible');
      }
    });
  });
}

/**
 * Validate a single form field
 */
function validateField(field) {
  const errorElement = field.nextElementSibling;

  if (!errorElement || !errorElement.classList.contains('form-error')) {
    return;
  }

  // Skip validation for non-required fields that are empty
  if (!field.hasAttribute('required') && !field.value.trim()) {
    errorElement.classList.remove('visible');
    return;
  }

  let isValid = true;
  let errorMessage = '';

  // Basic validation
  if (field.hasAttribute('required') && !field.value.trim()) {
    isValid = false;
    errorMessage = 'This field is required';
  } else if (field.type === 'email' && field.value.trim()) {
    // Email validation
    if (!validateEmail(field.value.trim())) {
      isValid = false;
      errorMessage = 'Please enter a valid email address';
    }
  } else if (field.dataset.type === 'phone' && field.value.trim()) {
    // Phone validation
    if (!validatePhone(field.value.trim())) {
      isValid = false;
      errorMessage = 'Please enter a valid phone number';
    }
  }

  // Update UI based on validation result
  if (!isValid) {
    errorElement.textContent = errorMessage;
    errorElement.classList.add('visible');
    field.classList.add('error');
    return false;
  } else {
    errorElement.classList.remove('visible');
    field.classList.remove('error');

    // Add success indicator for filled fields
    if (field.value.trim() && field.type !== 'textarea') {
      showSuccessIndicator(field);
    }
    return true;
  }
}

/**
 * Show success indicator for valid inputs
 */
function showSuccessIndicator(input) {
  // Remove any existing indicator first
  removeSuccessIndicator(input);

  const inputParent = input.parentNode;
  if (!inputParent) return;

  // Create the indicator element
  const indicator = document.createElement('span');
  indicator.className = 'success-indicator';
  indicator.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" fill="currentColor"/></svg>';

  // Position the indicator
  inputParent.appendChild(indicator);
}

/**
 * Remove success indicator
 */
function removeSuccessIndicator(input) {
  const parent = input.parentNode;
  if (!parent) return;

  const indicators = parent.querySelectorAll('.success-indicator');
  indicators.forEach((indicator) => {
    indicator.remove();
  });
}

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
  e.preventDefault();

  const form = e.target;
  const submitButton = form.querySelector('.form-submit');
  const formFields = form.querySelectorAll('.form-input');

  // Check honeypot for spam detection
  const honeypot = form.querySelector('.honeypot');
  if (honeypot && honeypot.value) {
    return; // Likely spam submission
  }

  // Validate all fields
  let isValid = true;
  let firstInvalidField = null;

  formFields.forEach((field) => {
    if (!validateField(field) && !firstInvalidField) {
      firstInvalidField = field;
      isValid = false;
    }
  });

  if (!isValid && firstInvalidField) {
    // Scroll to first invalid field
    firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => firstInvalidField.focus(), 500);
    return;
  }

  // Form is valid, proceed with submission
  if (!submitButton) {
    console.error('Submit button not found');
    return;
  }

  // Save original button text
  const buttonText = submitButton.innerHTML;
  submitButton.disabled = true;

  // Animate button to loading state
  submitButton.innerHTML =
    '<i class="fas fa-circle-notch fa-spin" style="margin-right: 8px;"></i> Sending...';

  // Update status for screen readers
  const statusEl = form.querySelector('.form-status');
  if (statusEl) {
    statusEl.textContent = 'Form submitting, please wait...';
  }

  // Get property name from URL or page title
  let propertyName = '';
  const pathParts = window.location.pathname.split('/').filter((part) => part);
  const propertyId =
    pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];
  const pageTitle = document.title;

  if (pageTitle) {
    const titleParts = pageTitle.split(' - ');
    propertyName = titleParts[0] || '';
  }

  // Create FormData object manually to ensure all fields are properly named
  const formData = new FormData();

  // Process form fields in the exact specified order using numbered prefixes
  // This forces Formspree to display them in the correct order since it alphabetizes field names
  const fieldOrder = [
    { id: 'property-first-name', label: '01. First Name' },
    { id: 'property-last-name', label: '02. Last Name' },
    { id: 'property-email', label: '03. Email' },
    { id: 'property-phone', label: '04. Phone' },
    { id: 'property-state', label: '05. State' },
    { id: 'property-message', label: '06. Message' },
  ];

  // Add form fields in specified order
  fieldOrder.forEach((fieldInfo) => {
    const field = form.querySelector(`#${fieldInfo.id}`);
    if (field && field.value.trim()) {
      formData.append(fieldInfo.label, field.value);
    }
  });

  // Add any other form fields not in the specified order
  const processedFieldIds = fieldOrder.map((f) => f.id);
  form.querySelectorAll('input, textarea, select').forEach((field) => {
    if (field.classList.contains('honeypot')) return; // Skip honeypot fields

    if (!processedFieldIds.includes(field.id) && field.value.trim()) {
      let fieldName = '';
      if (field.id) {
        const parts = field.id.split('-');
        if (parts.length > 1) {
          fieldName = parts.slice(1).join(' '); // Get all parts after the first one
          // Capitalize first letter of each word
          fieldName = fieldName.replace(/\b\w/g, (l) => l.toUpperCase());
        } else {
          fieldName = field.id; // Use the whole ID if no dash
        }
        formData.append(`07. ${fieldName}`, field.value);
      }
    }
  });

  // Add property information after form fields
  formData.append('08. Property Name', propertyName);
  formData.append('09. Property ID', propertyId);

  // Add user metrics report at the end
  if (typeof getUserMetricsReport === 'function') {
    try {
      const metricsReport = getUserMetricsReport();
      formData.append('10. User Activity Report', metricsReport);
    } catch (error) {
      console.warn('Failed to generate user metrics report:', error);
    }
  }

  // Formspree endpoint
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mkgbawvq'; //ASHTON GRAY - Properties
  // const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mwpoaqjy'; PERSONAL FOR TESTING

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
        // Add a minimum 500ms delay before showing success
        setTimeout(() => {
          // Hide form and header
          form.style.display = 'none';
          const modalHeader = document.querySelector(
            '.property-contact-modal-header'
          );
          if (modalHeader) {
            modalHeader.style.display = 'none';
          }

          // Show success message with GSAP animation
          const thankYouMessage = document.querySelector('.thank-you-message');
          if (thankYouMessage) {
            thankYouMessage.classList.add('visible');

            // GSAP animation for thank you message
            gsap.fromTo(
              thankYouMessage,
              {
                opacity: 0,
                y: 30,
                scale: 0.9,
              },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.6,
                ease: 'back.out(1.7)',
              }
            );

            // Animate the icon with a slight delay
            const thankYouIcon =
              thankYouMessage.querySelector('.thank-you-icon');
            if (thankYouIcon) {
              gsap.fromTo(
                thankYouIcon,
                {
                  scale: 0,
                  rotation: -180,
                },
                {
                  scale: 1,
                  rotation: 0,
                  duration: 0.5,
                  delay: 0.2,
                  ease: 'back.out(1.7)',
                }
              );
            }
          }

          // Update status for screen readers
          if (statusEl) {
            statusEl.textContent = 'Form submitted successfully. Thank you!';
          }

          // Reset form
          form.reset();

          // Clear any visible error messages
          if (statusEl) {
            statusEl.textContent = '';
            statusEl.removeAttribute('role');
            statusEl.style.color = '';
            statusEl.classList.remove('visible');
          }

          // Reset button
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Send Message';
          }

          // Remove success indicators
          document
            .querySelectorAll('.success-indicator')
            .forEach((indicator) => {
              indicator.remove();
            });
        }, 500); // 500ms delay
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
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.innerHTML = buttonText;
          }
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
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = buttonText;
      }
    });
}

/**
 * Email validation helper function
 */
function validateEmail(email) {
  const re =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
}

/**
 * Phone number validation
 */
function validatePhone(phone) {
  // Allow various formats but require at least 10 digits
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 10;
}

/**
 * Get the scrollbar width
 * Source: https://stackoverflow.com/a/13382818/477568
 */
function getScrollbarWidth() {
  // Creating invisible container
  const outer = document.createElement('div');
  outer.style.visibility = 'hidden';
  outer.style.overflow = 'scroll'; // forcing scrollbar to appear
  outer.style.position = 'absolute';
  outer.style.width = '100px';
  outer.style.height = '100px';
  document.body.appendChild(outer);

  // Creating inner element and placing in the container
  const inner = document.createElement('div');
  inner.style.width = '100%';
  inner.style.height = '100%';
  outer.appendChild(inner);

  // Calculating the difference between container's full width and the child's width
  const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;

  // Removing the elements
  outer.parentNode.removeChild(outer);

  return scrollbarWidth;
}

/**
 * Check URL parameters and open contact modal if requested
 */
function checkAndOpenContactModal() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('contact') === 'true') {
    // Wait a bit for the page to fully load, then open the modal
    setTimeout(() => {
      if (typeof window.openPropertyContactModal === 'function') {
        window.openPropertyContactModal();

        // Clean up URL parameter
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }
    }, 0);
  }
}

/**
 * Handle browser back button to return to cached state
 */
function handleBackNavigation() {
  // Check if this is a back navigation to the main page with cached state
  const cached = sessionStorage.getItem('propertyModalCache');
  if (cached) {
    try {
      const cache = JSON.parse(cached);
      const isRecent = Date.now() - cache.timestamp < 300000; // 5 minutes

      if (
        isRecent &&
        cache.propertyId &&
        cache.modalWasOpen &&
        cache.referrerUrl
      ) {
        // Navigate back to the main page and restore state
        window.location.href = cache.referrerUrl;
        return;
      }
    } catch (error) {
      console.warn('Error handling back navigation:', error);
      sessionStorage.removeItem('propertyModalCache');
    }
  }
}

// Add back button listener for property pages
document.addEventListener('DOMContentLoaded', function () {
  // Add a custom back button or handle browser back button
  window.addEventListener('popstate', handleBackNavigation);
});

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
   * Get scrollbar width for layout shift prevention
   */
  function getScrollbarWidth() {
    const outer = document.createElement('div');
    outer.style.visibility = 'hidden';
    outer.style.overflow = 'scroll';
    outer.style.msOverflowStyle = 'scrollbar';
    document.body.appendChild(outer);

    const inner = document.createElement('div');
    outer.appendChild(inner);

    const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
    outer.parentNode.removeChild(outer);

    return scrollbarWidth;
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

    // Add placeholder to prevent layout shifts only for non-mobile devices
    if (window.innerWidth > 768) {
      const scrollbarWidth = getScrollbarWidth();
      document.body.style.transition = 'padding-right 0.2s ease';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    modalOverlay.style.display = 'flex';
    setTimeout(() => {
      modalOverlay.classList.add('active');
    }, 10);

    document.body.style.overflow = 'hidden';
  }

  /**
   * Close the modal with animation
   */
  function closeModal() {
    modalOverlay.classList.remove('active');

    setTimeout(() => {
      modalOverlay.style.display = 'none';
      document.body.style.overflow = '';

      // Remove placeholder only for non-mobile devices
      if (window.innerWidth > 768) {
        document.body.style.transition = 'padding-right 0.2s ease';
        document.body.style.paddingRight = '';

        // Remove transition after animation completes
        setTimeout(() => {
          document.body.style.transition = '';
        }, 200);
      }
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

    // Add placeholder to prevent layout shifts only for non-mobile devices
    if (window.innerWidth > 768) {
      const scrollbarWidth = getScrollbarWidth();
      document.body.style.transition = 'padding-right 0.2s ease';
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    modalOverlay.style.display = 'flex';
    setTimeout(() => {
      modalOverlay.classList.add('active');
    }, 10);

    document.body.style.overflow = 'hidden';
  }

  /**
   * Close the modal with animation
   */
  function closeModal() {
    modalOverlay.classList.remove('active');

    setTimeout(() => {
      modalOverlay.style.display = 'none';
      document.body.style.overflow = '';

      // Remove placeholder only for non-mobile devices
      if (window.innerWidth > 768) {
        document.body.style.transition = 'padding-right 0.2s ease';
        document.body.style.paddingRight = '';

        // Remove transition after animation completes
        setTimeout(() => {
          document.body.style.transition = '';
        }, 200);
      }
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
  if (submitButton) {
    // Save original button text
    const buttonText = submitButton.innerHTML;
    submitButton.disabled = true;

    // Animate button to loading state
    submitButton.innerHTML =
      '<i class="fas fa-circle-notch fa-spin" style="margin-right: 8px;"></i> Sending...';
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

  // Create FormData
  const formData = new FormData(form);
  formData.append('Property Name', propertyName);
  formData.append('Property ID', propertyId);

  // Formspree endpoint
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mkgbawvq';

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

          // Reset form
          form.reset();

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
        throw new Error('Form submission failed');
      }
    })
    .catch((error) => {
      console.error('Form submission error:', error);

      // Add minimum delay for consistency
      setTimeout(() => {
        // Reset button
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = 'Try Again';
        }

        // Show error message
        alert(
          'There was an error submitting your form. Please try again later.'
        );
      }, 500);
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
    }, 500);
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

/**
 * Contact Tabs Module
 * Handles audience tab switching functionality and indicator animations
 */

import { ensureButtonsVisible } from './contact-visibility.js';

/**
 * Set up audience tab switching functionality with color themes
 */
export function setupAudienceTabs(elements) {
  const { audienceTabs, audienceIndicator, audienceContents } = elements;

  if (!audienceIndicator || audienceTabs.length === 0) return;

  // Default content for each audience type
  const defaultMessages = {
    realestate:
      "I'm interested one of your properties online and want to learn more.",
    investors:
      'I am a qualified investor able to discuss potential investment opportunities.',
  };

  // Initialize textareas with default content if they're empty
  document.addEventListener('DOMContentLoaded', () => {
    document
      .querySelectorAll('textarea[data-type="message"]')
      .forEach((textarea) => {
        const audienceContainer = textarea.closest('[data-audience]');
        if (audienceContainer) {
          const audienceType = audienceContainer.getAttribute('data-audience');
          // Only set default if empty
          if (!textarea.value.trim() && defaultMessages[audienceType]) {
            textarea.value = defaultMessages[audienceType];
          }
        }
      });
  });

  // Set initial position for indicator based on first active tab
  const initialActiveTab =
    document.querySelector('.audience-tab.active') || audienceTabs[0];

  // Make sure realestate tab is active by default (formerly providers)
  const realEstateTab = document.querySelector('[data-audience="realestate"]');
  if (realEstateTab) {
    audienceTabs.forEach((t) => t.classList.remove('active'));
    realEstateTab.classList.add('active');
  } else {
    audienceTabs[0].classList.add('active');
  }

  // Make sure realestate content is active
  const realEstateContent = document.querySelector(
    '.audience-specific[data-audience="realestate"]'
  );
  if (realEstateContent) {
    audienceContents.forEach((c) => c.classList.remove('active'));
    realEstateContent.classList.add('active');
  } else {
    audienceContents[0].classList.add('active');
  }

  // Set initial audience data attribute
  audienceIndicator.setAttribute('data-audience', 'realestate');

  // Make updateIndicator available globally
  window.updateIndicator = updateIndicator;

  // Initialize indicator position
  updateIndicator(realEstateTab || initialActiveTab);

  // Add click event listeners to tabs
  audienceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      // Get audience type
      const audienceType = tab.getAttribute('data-audience');

      // Save current form values before switching tabs
      const currentFormValues = {};
      const currentForm = document.querySelector(
        '.audience-specific.active form'
      );

      if (currentForm) {
        // Store common field values from the currently active form
        const fieldTypes = [
          'first-name',
          'last-name',
          'email',
          'phone',
          'state',
          'message',
        ];
        fieldTypes.forEach((fieldType) => {
          const field = currentForm.querySelector(`[data-type="${fieldType}"]`);
          if (field && field.value) {
            // For textarea/message, only store if it's different from default placeholder
            if (fieldType === 'message') {
              const currentAudienceType = currentForm
                .closest('[data-audience]')
                .getAttribute('data-audience');
              const defaultMessage = defaultMessages[currentAudienceType] || '';

              // Only save message if it's different from the default
              if (field.value !== defaultMessage) {
                currentFormValues[fieldType] = field.value;
              }
            } else {
              currentFormValues[fieldType] = field.value;
            }
          }
        });
      }

      // Update active states
      audienceTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      // Update indicator position and color with animation
      updateIndicator(tab, audienceType);

      // Update audience data attribute
      audienceIndicator.setAttribute('data-audience', audienceType);

      // Update visible content with iOS-inspired transition
      audienceContents.forEach((content) => {
        // First fade out all content
        if (content.classList.contains('active')) {
          gsap.to(content, {
            opacity: 0,
            y: -10,
            duration: 0.3,
            ease: 'power2.out',
            onComplete: () => {
              // After fade out
              audienceContents.forEach((c) => c.classList.remove('active'));
              content.style.display = 'none';

              // Show and animate the selected content
              audienceContents[index].classList.add('active');
              audienceContents[index].style.display = 'block';

              // Apply correct button styling based on audience type
              const targetButton =
                audienceContents[index].querySelector('.form-submit');
              if (targetButton) {
                // Remove all audience-specific classes first
                targetButton.classList.remove(
                  'providers-submit',
                  'investors-submit'
                );

                // Add the appropriate class based on audience type
                if (audienceType === 'realestate') {
                  targetButton.classList.add('investors-submit'); // Blue treatment
                } else if (audienceType === 'investors') {
                  targetButton.classList.add('providers-submit'); // Green treatment
                }
              }

              // Transfer stored form values to the newly visible form
              const newForm = audienceContents[index].querySelector('form');
              if (newForm) {
                // Populate common fields with saved values
                Object.keys(currentFormValues).forEach((fieldType) => {
                  const field = newForm.querySelector(
                    `[data-type="${fieldType}"]`
                  );
                  if (field) {
                    // For message/textarea fields, handle specially
                    if (fieldType === 'message') {
                      // Only set message if we have a saved value (modified by user)
                      if (currentFormValues[fieldType]) {
                        field.value = currentFormValues[fieldType];
                      }
                      // Otherwise, leave default text for this audience (already filled in HTML)
                    } else {
                      field.value = currentFormValues[fieldType];
                    }

                    // Trigger blur event to validate and show success indicators
                    if (
                      field.value &&
                      // For textareas, only trigger validation if content differs from default
                      (field.tagName.toLowerCase() !== 'textarea' ||
                        field.value !== defaultMessages[audienceType])
                    ) {
                      // Use requestAnimationFrame to ensure DOM is updated smoothly
                      requestAnimationFrame(() => {
                        setTimeout(() => {
                          const event = new Event('blur');
                          field.dispatchEvent(event);
                        }, 50);
                      });
                    }
                  }
                });
              }

              gsap.fromTo(
                audienceContents[index],
                { opacity: 0, y: 20 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.5,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                  onComplete: function () {
                    // Make sure buttons are visible after tab change
                    ensureButtonsVisible(elements);
                  },
                }
              );
            },
          });
        }
      });
    });
  });

  // --- Ensure only the investors tab is visible on load ---
  const investorsTab = document.querySelector('[data-audience="investors"]');
  const investorsContent = document.querySelector(
    '.audience-specific[data-audience="investors"]'
  );
  audienceTabs.forEach((t) => t.classList.remove('active'));
  if (investorsTab) {
    investorsTab.classList.add('active');
  } else {
    audienceTabs[0].classList.add('active');
  }
  audienceContents.forEach((c) => c.classList.remove('active'));
  if (investorsContent) {
    investorsContent.classList.add('active');
  } else {
    audienceContents[0].classList.add('active');
  }

  // --- Run the tab switching logic for investors, then realestate, in the background ---
  // Use requestAnimationFrame to ensure smooth execution
  requestAnimationFrame(() => {
    setTimeout(() => {
      const investorsTab = document.querySelector(
        '.audience-tab[data-audience="investors"]'
      );
      const realEstateTab = document.querySelector(
        '.audience-tab[data-audience="realestate"]'
      );
      if (investorsTab && realEstateTab) {
        investorsTab.click();
        // Use requestAnimationFrame for nested setTimeout to prevent violations
        requestAnimationFrame(() => {
          setTimeout(() => {
            realEstateTab.click();
          }, 50);
        });
      } else if (realEstateTab) {
        realEstateTab.click();
      }
    }, 0);
  });
}

/**
 * Update the position and styling of the audience tab indicator
 * Exported to window for global access
 */
export function updateIndicator(activeTab, audienceType) {
  const audienceIndicator = document.querySelector('.audience-indicator');
  if (!audienceIndicator || !activeTab) return;

  // Get the exact dimensions and position
  const tabRect = activeTab.getBoundingClientRect();
  const tabsWrapperRect = document
    .querySelector('.audience-tabs-wrapper')
    .getBoundingClientRect();

  // Calculate the exact offset position (accounting for the 3px adjustment in CSS)
  const xPos = activeTab.offsetLeft - 3;

  // Update indicator position with faster animation and snappier easing
  gsap.to(audienceIndicator, {
    width: activeTab.offsetWidth,
    x: xPos,
    duration: 0.3, // Reduced from 0.5 to 0.3 for faster animation
    ease: 'expo.out', // Simplified easing with faster feel
  });
}

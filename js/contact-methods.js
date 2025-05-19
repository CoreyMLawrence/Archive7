/**
 * Contact Methods Module
 * Handles alternative contact methods like calendly integration
 */

/**
 * Set up alternative contact methods functionality
 */
export function setupAltContactMethods(elements) {
  const { scheduleButtons } = elements;

  // Schedule meeting buttons
  if (scheduleButtons) {
    scheduleButtons.forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const calendlyContainer = button
          .closest('.form-panel')
          .querySelector('.calendly-container');

        if (calendlyContainer) {
          if (calendlyContainer.classList.contains('visible')) {
            // Hide calendly container with animation
            gsap.to(calendlyContainer, {
              height: 0,
              opacity: 0,
              duration: 0.4,
              ease: 'power2.inOut',
              onComplete: () => {
                calendlyContainer.classList.remove('visible');
              },
            });
          } else {
            // Load and show calendly container
            calendlyContainer.classList.add('visible');

            if (!calendlyContainer.hasAttribute('data-loaded')) {
              loadCalendly(calendlyContainer);
              calendlyContainer.setAttribute('data-loaded', 'true');
            }

            // Animate container expansion
            gsap.fromTo(
              calendlyContainer,
              { height: 0, opacity: 0 },
              {
                height: 'auto',
                opacity: 1,
                duration: 0.5,
                ease: 'power2.inOut',
                onComplete: () => {
                  // Scroll to show calendly container
                },
              }
            );
          }
        }
      });
    });
  }
}

/**
 * Load Calendly widget into container
 */
export function loadCalendly(container) {
  // Create Calendly script
  const script = document.createElement('script');
  script.src = 'https://assets.calendly.com/assets/external/widget.js';
  script.async = true;
  document.head.appendChild(script);

  // Initialize Calendly widget when script loads
  script.onload = function () {
    if (window.Calendly) {
      window.Calendly.initInlineWidget({
        url: 'https://calendly.com/your-account/30min',
        parentElement: container,
        prefill: {},
        utm: {},
      });
    }
  };
}

/**
 * Contact Animations Module
 * Handles all animation effects for the contact section
 */

/**
 * Initialize and set up animations for the contact section
 * Handles entrance animations and the scroll-based glow effect
 * @param {Object} elements - Object containing DOM elements
 * @param {HTMLElement} elements.contactSection - The main contact section element
 */
export function initContactAnimations(elements) {
  const { contactSection } = elements;

  // Validate required elements
  if (!contactSection) {
    console.warn('Contact section element not found');
    return;
  }

  // Main section entrance animation with staggered reveal
  const mainTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: contactSection,
      start: 'top 70%',
      end: 'center center',
      toggleActions: 'play none none reverse',
      markers: false, // Set to true for debugging
    },
  });

  // Header animations - sliding up with fade
  mainTimeline.from('.contact-title', {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
  });

  // Form rows staggered entrance
  mainTimeline.from(
    '.form-row',
    {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger: 0.1,
      ease: 'power2.out',
    },
    '-=0.2'
  );

  // Submit button entrance with proper visibility handling
  mainTimeline.from(
    '.form-submit-wrapper .form-submit',
    {
      opacity: 0,
      y: 20,
      duration: 0.5,
      ease: 'back.out(1.7)',
      onStart: function () {
        // Ensure all submit buttons are visible
        const submitButtons = document.querySelectorAll('.form-submit');
        submitButtons.forEach((btn) => {
          btn.style.visibility = 'visible';
          btn.style.display = 'inline-flex';
          btn.style.opacity = '1';
        });
      },
      onComplete: function () {
        // Ensure buttons remain visible after animation completes
        const submitButtons = document.querySelectorAll('.form-submit');
        submitButtons.forEach((btn) => {
          btn.style.visibility = 'visible';
          btn.style.display = 'inline-flex';
          btn.style.opacity = '1';
          // Remove any inline transforms that might be affecting visibility
          btn.style.transform = '';
        });
      },
      // Removed clearProps: false as it's not a valid GSAP value
    },
    '-=0.1'
  );

  // Alt contact entrance
  mainTimeline.from(
    '.alt-contact',
    {
      opacity: 0,
      y: 15,
      duration: 0.5,
      ease: 'power2.out',
    },
    '-=0.3'
  );

  // Return timeline for potential external control
  return mainTimeline;
}

/**
 * Clean up animations and ScrollTriggers
 * Call this when the component is destroyed or needs cleanup
 */
export function cleanupContactAnimations() {
  // Kill all ScrollTriggers associated with contact section
  ScrollTrigger.getAll().forEach((trigger) => {
    if (
      trigger.vars.trigger &&
      trigger.vars.trigger.classList.contains('contact-section')
    ) {
      trigger.kill();
    }
  });
}

/**
 * Pause all contact animations
 */
export function pauseContactAnimations() {
  const contactTimeline = gsap.globalTimeline
    .getChildren()
    .find(
      (timeline) =>
        timeline.vars.scrollTrigger &&
        timeline.vars.scrollTrigger.trigger &&
        timeline.vars.scrollTrigger.trigger.classList.contains(
          'contact-section'
        )
    );

  if (contactTimeline) {
    contactTimeline.pause();
  }
}

/**
 * Resume all contact animations
 */
export function resumeContactAnimations() {
  const contactTimeline = gsap.globalTimeline
    .getChildren()
    .find(
      (timeline) =>
        timeline.vars.scrollTrigger &&
        timeline.vars.scrollTrigger.trigger &&
        timeline.vars.scrollTrigger.trigger.classList.contains(
          'contact-section'
        )
    );

  if (contactTimeline) {
    contactTimeline.resume();
  }
}

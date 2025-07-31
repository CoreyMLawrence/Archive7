/**
 * Contact Animations Module
 * Handles all animation effects for the contact section
 */

/**
 * Initialize and set up animations for the contact section
 * Handles entrance animations and the scroll-based glow effect
 */
export function initContactAnimations(elements) {
  const { contactSection } = elements;

  // Main section entrance animation with staggered reveal
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: contactSection,
      start: 'top 70%',
      end: 'center center',
      toggleActions: 'play none none none',
    },
  });

  // Header animations - sliding up with fade
  timeline.from('.contact-title', {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
  });

  // Form rows staggered entrance
  formTimeline.from(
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

  // Submit button entrance - avoid animation that might hide the button
  formTimeline.from(
    '.form-submit-wrapper .form-submit',
    {
      opacity: 0,
      y: 20,
      duration: 0.5,
      ease: 'back.out(1.7)',
      onStart: function () {
        // Ensure all submit buttons are visible
        document.querySelectorAll('.form-submit').forEach((btn) => {
          btn.style.visibility = 'visible';
          btn.style.display = 'inline-flex';
          btn.style.opacity = '1';
        });
      },
      onComplete: function () {
        // Ensure buttons remain visible after animation completes
        document.querySelectorAll('.form-submit').forEach((btn) => {
          btn.style.visibility = 'visible';
          btn.style.display = 'inline-flex';
          btn.style.opacity = '1';
          // Remove any inline transforms that might be affecting visibility
          btn.style.transform = '';
        });
      },
      clearProps: false, // Don't clear visible props we just set
    },
    '-=0.1'
  );

  // Alt contact entrance
  formTimeline.from(
    '.alt-contact',
    {
      opacity: 0,
      y: 15,
      duration: 0.5,
      ease: 'power2.out',
    },
    '-=0.3'
  );
}

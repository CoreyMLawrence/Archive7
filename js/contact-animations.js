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

  // Background glow animations - subtle floating effect
  const glows = document.querySelectorAll('.contact-glow');

  glows.forEach((glow) => {
    gsap.to(glow, {
      x: 'random(-40, 40)',
      y: 'random(-40, 40)',
      duration: 'random(25, 35)',
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  });

  // Add form glow elements to each form panel
  document.querySelectorAll('.form-panel').forEach((panel) => {
    // Only add the glow if it doesn't already exist
    if (!panel.querySelector('.form-glow')) {
      const formGlow = document.createElement('div');
      formGlow.className = 'form-glow';
      panel.prepend(formGlow); // Insert as first child
    }
  });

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
    onComplete: () => {
      setupTogetherEffect();
      ScrollTrigger.refresh(); // <--- force update so the scrub effect shows on refresh or button scroll
    },
  });

  /**
   * Sets up the scroll-based glow effect for the "Together" text
   * Uses a unified animation approach for all devices
   */
  function setupTogetherEffect() {
    const togetherElement = document.querySelector('.contact-title .together');
    if (!togetherElement) return;

    // Set data-text attribute for ::after to use
    togetherElement.setAttribute('data-text', togetherElement.textContent);

    // Create a direct DOM style element for dynamic updates
    const styleEl = document.createElement('style');
    document.head.appendChild(styleEl);

    // Unified implementation with scrub for all devices
    gsap.timeline({
      scrollTrigger: {
        trigger: '.contact-header',
        start: 'top 60%',
        end: 'top 20%',
        scrub: 3,
        markers: false,
        onEnter: () => {
          // Create a baseline visible state
          styleEl.textContent = `
            .contact-title .together::after {
              opacity: 0;
              height: 100%;
              filter: blur(15px);
              transform: scaleY(0.5);
              transition: opacity 0.3s ease-out;
            }
          `;
        },
        onUpdate: updateStyle,
        onLeaveBack: () => {
          // Reset when scrolling back up out of view
          styleEl.textContent = `
            .contact-title .together::after {
              opacity: 0;
              height: 0%;
              filter: blur(15px);
              transform: scaleY(0.5);
              transition: all 0.3s ease-out;
            }
          `;
        },
        onRefresh: updateStyle, // <-- recalc immediately on refresh/scrollTo
      },
    });

    function updateStyle(self) {
      // Calculate values with smoother progression
      const progress = self.progress;
      const easeProgress = progress * (2 - progress); // Ease-out curve
      const height = easeProgress * 400 + 100; // 0% to 400% - smoother progression
      const opacity = easeProgress * 0.9; // 0 to 1.0 (full range)
      const blur = 15 + easeProgress * 2; // 15px to 17px
      const scaleY = 0.5 + easeProgress * 0.7; // 0.5 to 1.2 scale

      // Update the styles with precise values
      styleEl.textContent = `
        .contact-title .together::after {
          opacity: ${opacity.toFixed(3)};
          height: ${height.toFixed(1)}%;
          filter: blur(${blur.toFixed(1)}px);
          transform: scaleY(${scaleY.toFixed(3)});
          transition: none;
        }
      `;
    }
  }

  timeline.from(
    '.contact-subtitle',
    {
      y: 30,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    },
    '-=0.4'
  );

  // Form panel reveal - scale with shadow
  timeline.from(
    '.form-panel',
    {
      opacity: 0,
      scale: 0.97,
      y: 20,
      duration: 0.9,
      ease: 'power2.out',
      clearProps: 'all',
    },
    '-=0.2'
  );

  // Staggered form field entrance - iOS-inspired cascading effect
  const formTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.form-panel',
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });

  // Audience tagline and heading animations
  formTimeline.from('.audience-tagline', {
    opacity: 0,
    y: 15,
    duration: 0.5,
    ease: 'power2.out',
  });

  formTimeline.from(
    '.audience-heading',
    {
      opacity: 0,
      y: 15,
      duration: 0.5,
      ease: 'power2.out',
    },
    '-=0.3'
  );

  formTimeline.from(
    '.audience-description',
    {
      opacity: 0,
      y: 15,
      duration: 0.5,
      ease: 'power2.out',
    },
    '-=0.3'
  );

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

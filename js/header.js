/**
 * Header behavior management
 *
 * Controls the header appearance based on scroll position relative to the hero section.
 * Uses requestAnimationFrame for smooth performance.
 */
document.addEventListener('DOMContentLoaded', function () {
  // Get essential DOM elements
  const header = document.querySelector('header');
  const hero = document.querySelector('.hero');

  // Exit if required elements don't exist
  if (!header || !hero) return;

  // Store hero height for scroll comparison
  let heroHeight = hero.offsetHeight;
  let lastScrollY = window.scrollY;
  let isAnimating = false;

  // Properly initialize the header based on initial scroll position
  function initializeHeader() {
    // Disable transitions during initialization
    header.classList.add('no-transition');

    if (window.scrollY > heroHeight) {
      // Start in the "below hero" state
      header.classList.add('below-hero');
      header.classList.remove('in-hero');
      // Ensure we're not showing any animations yet
      header.classList.remove('animate-up', 'animate-down');
    } else {
      // Start in the "in hero" state
      header.classList.add('in-hero');
      header.classList.remove('below-hero');
      // Ensure we're not showing any animations yet
      header.classList.remove('animate-up', 'animate-down');
    }

    // Force reflow before removing the no-transition class
    void header.offsetWidth;

    // Allow transitions after initialization
    setTimeout(() => {
      header.classList.remove('no-transition');
    }, 50);
  }

  /**
   * Updates header state based on scroll position
   * Handles animations when crossing the hero boundary in either direction
   */
  function updateHeader() {
    if (isAnimating) return;

    const currentScrollY = window.scrollY;
    const wasAboveHero = lastScrollY <= heroHeight;
    const isBelowHero = currentScrollY > heroHeight;

    // Detect crossing the hero boundary
    if (wasAboveHero && isBelowHero) {
      // SCROLLING DOWN past hero boundary
      isAnimating = true;

      // Step 1: First hide the header with animation
      header.classList.add('animate-up');
      header.classList.remove('animate-down');

      // Step 2: After animation completes, the animationend handler will
      // change the header state and trigger the "down" animation
    } else if (!wasAboveHero && !isBelowHero) {
      // SCROLLING UP into hero boundary
      isAnimating = true;

      // Step 1: First hide the header with animation
      header.classList.add('animate-up');
      header.classList.remove('animate-down');

      // Step 2: After animation completes, the animationend handler will
      // change the header state and trigger the "down" animation
    }

    // Update reference scroll position
    lastScrollY = currentScrollY;
  }

  // Handle animation end to properly sequence transitions
  header.addEventListener('animationend', (e) => {
    if (e.animationName === 'slideUp') {
      // Header is now off-screen

      // Determine if we're above or below the hero
      const currentlyBelowHero = window.scrollY > heroHeight;

      if (currentlyBelowHero) {
        // We're below hero section - apply below-hero styles when off-screen
        header.classList.add('below-hero');
        header.classList.remove('in-hero');
      } else {
        // We're in hero section - apply in-hero styles when off-screen
        header.classList.add('in-hero');
        header.classList.remove('below-hero');
      }

      // Wait a moment for the class change to take effect (including logo size)
      setTimeout(() => {
        // Now animate the header back in with its new appearance
        header.classList.remove('animate-up');
        header.classList.add('animate-down');
      }, 50);
    } else if (e.animationName === 'slideDown') {
      // Animation complete - header is fully visible
      isAnimating = false;
    }
  });

  // Initialize header on page load
  initializeHeader();

  // Handle scroll events with requestAnimationFrame for performance
  window.addEventListener('scroll', () => requestAnimationFrame(updateHeader), {
    passive: true,
  });

  // Update measurements and header state on window resize
  window.addEventListener(
    'resize',
    () => {
      heroHeight = hero.offsetHeight;
      if (!isAnimating) {
        initializeHeader();
      }
    },
    { passive: true }
  );
});

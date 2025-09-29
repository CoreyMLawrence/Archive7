/**
 * Header behavior management with GSAP
 *
 * Controls the header appearance based on scroll position relative to the hero section.
 * Uses GSAP timeline for smooth, optimized animations.
 */
document.addEventListener('DOMContentLoaded', function () {
  // Get essential DOM elements
  const header = document.querySelector('header');
  const hero = document.querySelector('.hero');

  // Exit if required elements don't exist
  if (!header || !hero) return;

  // Check if header animations are disabled by a class
  if (header.classList.contains('no-header-animations')) return;

  // Check if header should always be in below-hero state
  const isBelowHeaderMode = header.classList.contains('below-header');

  // Check if GSAP is available
  if (typeof gsap === 'undefined') {
    console.warn('GSAP not loaded, falling back to basic header behavior');
    return;
  }

  // Store hero height for scroll comparison
  let heroHeight = hero.offsetHeight;
  let lastScrollY = window.scrollY;
  let isAnimating = false;
  let isInitialized = false;
  let animationFrameId = null;
  let headerTimeline = null;

  // Create GSAP timeline for header transitions
  function createHeaderTimeline() {
    if (headerTimeline) {
      headerTimeline.kill();
    }

    headerTimeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        isAnimating = false;
      },
    });

    // Timeline: Slide up, change state, slide down
    headerTimeline
      // Step 1: Slide header up off-screen
      .to(header, {
        y: '-100%',
        duration: 0.4,
        ease: 'power2.inOut',
      })
      // Step 2: Change state and positioning (this happens instantly while off-screen)
      .call(() => {
        const currentlyBelowHero = window.scrollY > heroHeight;
        if (currentlyBelowHero) {
          // Switch to below-hero state
          header.classList.add('below-hero');
          header.classList.remove('in-hero');
          // GSAP handles positioning - set to fixed
          gsap.set(header, { position: 'fixed' });
        } else {
          // Switch to in-hero state
          header.classList.add('in-hero');
          header.classList.remove('below-hero');
          // GSAP handles positioning - set to absolute
          gsap.set(header, { position: 'absolute' });
        }
        // Force reflow to ensure state changes take effect
        void header.offsetHeight;
      })
      // Step 3: Slide header down from off-screen
      .to(header, {
        y: '0%',
        duration: 0.4,
        ease: 'power2.inOut',
      });
  }

  // Properly initialize the header based on initial scroll position
  function initializeHeader() {
    // Prevent multiple initializations
    if (isInitialized) return;

    if (isBelowHeaderMode) {
      // Always show below-hero state when below-header class is present
      gsap.set(header, {
        y: '0%',
        zIndex: 1000,
        position: 'fixed',
      });

      header.classList.add('below-hero');
      header.classList.remove('in-hero');

      // Don't create timeline - no animations needed
      isInitialized = true;
      return;
    }

    // Set initial state without animation - GSAP handles all positioning
    gsap.set(header, {
      y: '0%',
      zIndex: 1000,
      position: window.scrollY > heroHeight ? 'fixed' : 'absolute',
    });

    if (window.scrollY > heroHeight) {
      // Start in the "below hero" state
      header.classList.add('below-hero');
      header.classList.remove('in-hero');
    } else {
      // Start in the "in hero" state
      header.classList.add('in-hero');
      header.classList.remove('below-hero');
    }

    // Create the timeline
    createHeaderTimeline();

    isInitialized = true;
  }

  /**
   * Updates header state based on scroll position
   * Handles animations when crossing the hero boundary in either direction
   */
  function updateHeader() {
    // Skip animations if in below-header mode
    if (isBelowHeaderMode) return;

    if (isAnimating || !isInitialized || !headerTimeline) return;

    const currentScrollY = window.scrollY;
    const wasAboveHero = lastScrollY <= heroHeight;
    const isBelowHero = currentScrollY > heroHeight;

    // Detect crossing the hero boundary
    if ((wasAboveHero && isBelowHero) || (!wasAboveHero && !isBelowHero)) {
      // Crossing the hero boundary in either direction
      isAnimating = true;

      // Play the timeline (slide up, change state, slide down)
      headerTimeline.restart();
    }

    // Update reference scroll position
    lastScrollY = currentScrollY;
  }

  // Initialize header on page load with delay to ensure DOM is ready
  setTimeout(() => {
    initializeHeader();
  }, 50);

  // Handle scroll events with requestAnimationFrame for performance
  function handleScroll() {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = requestAnimationFrame(updateHeader);
  }

  window.addEventListener('scroll', handleScroll, {
    passive: true,
  });

  // Update measurements and header state on window resize
  window.addEventListener(
    'resize',
    () => {
      heroHeight = hero.offsetHeight;
      if (!isAnimating && isInitialized && !isBelowHeaderMode) {
        // Re-create timeline on resize to ensure proper state (only if not in below-header mode)
        createHeaderTimeline();
      }
    },
    { passive: true }
  );

  // Cleanup function to prevent memory leaks
  window.addEventListener('beforeunload', () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    if (headerTimeline) {
      headerTimeline.kill();
    }
  });
});

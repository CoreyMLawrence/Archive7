document.addEventListener('DOMContentLoaded', function () {
  initPropertySlider();
});

function initPropertySlider() {
  const slider = document.querySelector('.property-slider');
  const sliderTrack = document.querySelector('.property-slider-track');

  // Add padding elements if they don't exist
  if (sliderTrack) {
    // Add padding element at the beginning if it doesn't exist
    if (!sliderTrack.querySelector('.property-slider-padding.start-padding')) {
      const startPadding = document.createElement('div');
      startPadding.className = 'property-slider-padding start-padding';
      sliderTrack.insertBefore(startPadding, sliderTrack.firstChild);
    }

    // Replace end padding with CTA card
    if (!sliderTrack.querySelector('.property-cta-card')) {
      // Remove end padding if it exists
      const existingEndPadding = sliderTrack.querySelector(
        '.property-slider-padding.end-padding'
      );
      if (existingEndPadding) {
        existingEndPadding.remove();
      }

      // Create gorgeous iOS-style CTA card
      const ctaCard = document.createElement('div');
      ctaCard.className = 'property-card property-cta-card';

      // Create the gradient background
      const ctaGradient = document.createElement('div');
      ctaGradient.className = 'property-cta-gradient';
      ctaCard.appendChild(ctaGradient);

      // Add floating elements for depth
      const floatingElement1 = document.createElement('div');
      floatingElement1.className = 'floating-element element-1';
      ctaCard.appendChild(floatingElement1);

      const floatingElement2 = document.createElement('div');
      floatingElement2.className = 'floating-element element-2';
      ctaCard.appendChild(floatingElement2);

      const floatingElement3 = document.createElement('div');
      floatingElement3.className = 'floating-element element-3';
      ctaCard.appendChild(floatingElement3);

      // Add content container
      const ctaContent = document.createElement('div');
      ctaContent.className = 'property-cta-content';

      // Add headline - shorter and more impactful
      const ctaHeadline = document.createElement('h3');
      ctaHeadline.className = 'property-cta-headline';
      ctaHeadline.textContent = 'Find Your Perfect Space';
      ctaContent.appendChild(ctaHeadline);

      // Add description - concise and conversion-focused
      const ctaDescription = document.createElement('p');
      ctaDescription.className = 'property-cta-description';
      ctaDescription.textContent =
        'Let our experts match you with the ideal property for your specific needs.';
      ctaContent.appendChild(ctaDescription);

      // Add CTA button - clearer action
      const ctaButton = document.createElement('a');
      ctaButton.href = '/contact';
      ctaButton.className = 'property-cta-button';
      ctaButton.textContent = 'Get Started';

      // Add arrow icon to button
      const svgIcon = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'svg'
      );
      svgIcon.setAttribute('width', '20');
      svgIcon.setAttribute('height', '20');
      svgIcon.setAttribute('viewBox', '0 0 20 20');
      svgIcon.setAttribute('fill', 'none');

      const path = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'path'
      );
      path.setAttribute('d', 'M5 10H15M15 10L10 5M15 10L10 15');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');

      svgIcon.appendChild(path);
      ctaButton.appendChild(svgIcon);

      ctaContent.appendChild(ctaButton);
      ctaCard.appendChild(ctaContent);

      // Add to slider
      sliderTrack.appendChild(ctaCard);

      // Make CTA card clickable
      ctaCard.addEventListener('click', (e) => {
        // Don't trigger if clicking directly on the button
        if (!e.target.closest('.property-cta-button')) {
          window.location.href = '/contact';
        }
      });

      // Add end padding after the CTA card for proper scrolling
      const endPadding = document.createElement('div');
      endPadding.className = 'property-slider-padding end-padding';
      sliderTrack.appendChild(endPadding);
    }
  }

  // Get cards after adding padding elements and CTA
  const cards = Array.from(document.querySelectorAll('.property-card'));
  const sliderSection = document.querySelector('.property-slider-section');
  const sliderTitle = document.querySelector(
    '.property-slider-container .section-title'
  );

  if (!slider || cards.length === 0) return;

  // Set initial scroll position to account for the first padding element
  // This makes it appear as if there's no padding
  if (slider && sliderTrack.querySelector('.property-slider-padding')) {
    // Get the width of the first padding element
    const firstPadding = sliderTrack.querySelector('.property-slider-padding');
    const paddingWidth = firstPadding.offsetWidth;

    // Set initial scroll position to hide the padding
    setTimeout(() => {
      slider.scrollLeft = paddingWidth;
    }, 0);
  }

  // Register ScrollTrigger plugin if not done already
  gsap.registerPlugin(ScrollTrigger);

  // Add card index variables for staggered animations
  cards.forEach((card, index) => {
    card.style.setProperty('--card-index', index);
  });

  // Ensure transitions are removed before animation starts
  cards.forEach((card) => {
    card.style.transition = 'none';
    const img = card.querySelector('.property-image');
    if (img) img.style.transition = 'none';
    const link = card.querySelector('.property-link svg');
    if (link) link.style.transition = 'none';
  });

  // Create a variable to track if the intro animation is still playing
  let introAnimationActive = false;
  let animationTimeline;

  // Function to cancel intro animation and enable normal scrolling
  const cancelIntroAnimation = () => {
    if (introAnimationActive && animationTimeline) {
      introAnimationActive = false;

      // Kill the timeline to immediately stop any animations
      animationTimeline.kill();

      // Re-enable normal scrolling behavior
      slider.style.scrollSnapType = 'x mandatory';
      reEnableTransitions();
    }
  };

  // Create a bold, iOS-inspired entrance animation
  function createEntranceAnimation() {
    // Initial states for dramatic entrance
    gsap.set(sliderTitle, {
      opacity: 0,
      y: 40,
      scale: 0.92,
    });

    gsap.set(cards, {
      opacity: 0,
      scale: 0.85,
      y: 80,
      rotationX: 15,
      transformOrigin: 'bottom center',
    });

    // Create the timeline
    const mainTl = gsap.timeline({
      onStart: () => {
        introAnimationActive = true;
      },
      onComplete: () => {
        introAnimationActive = false;
      },
    });

    // Title animation with dramatic scale-up
    mainTl.to(sliderTitle, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.2,
      ease: 'power3.out',
    });

    // Dramatic card entrance animation
    mainTl.to(
      cards,
      {
        opacity: 1,
        y: 0,
        rotationX: 0,
        scale: 1,
        stagger: {
          each: 0.08,
          from: 'start',
        },
        duration: 1.5,
        ease: 'power3.out',
      },
      '-=0.8'
    );

    // Horizontal scroll indicator (subtle automatic scroll)
    mainTl.to(
      slider,
      {
        scrollLeft:
          300 +
          (sliderTrack.querySelector('.property-slider-padding')
            ? sliderTrack.querySelector('.property-slider-padding').offsetWidth
            : 0),
        duration: 1.25,
        ease: 'power2.inOut',
        overwrite: true,
        onStart: () => {
          slider.style.scrollSnapType = 'none';
        },
      },
      '-=0.3'
    );

    // Scroll back to start with elastic bounce, accounting for the padding element
    mainTl.to(slider, {
      scrollLeft: sliderTrack.querySelector('.property-slider-padding')
        ? sliderTrack.querySelector('.property-slider-padding').offsetWidth
        : 0,
      duration: 0.75,
      ease: 'power3.out',
      onComplete: () => {
        slider.style.scrollSnapType = 'x mandatory';
        reEnableTransitions();
        introAnimationActive = false;
      },
    });

    return mainTl;
  }

  // Function to re-enable transitions after animation completes
  function reEnableTransitions() {
    slider.classList.add('slider-visible');

    cards.forEach((card) => {
      card.style.transition = 'transform 0.4s, box-shadow 0.5s';
      const img = card.querySelector('.property-image');
      if (img) img.style.transition = 'transform 0.8s ease-out';
      const link = card.querySelector('.property-link svg');
      if (link) link.style.transition = 'transform 0.3s ease';
    });
  }

  // Create the animation timeline
  animationTimeline = createEntranceAnimation();

  // Add event listeners to detect user interactions that should cancel the animation

  // 1. Detect manual horizontal scrolling within the slider
  slider.addEventListener(
    'wheel',
    (e) => {
      // Only cancel for horizontal scrolling or when shift+scroll creates horizontal movement
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        cancelIntroAnimation();
      }
    },
    { passive: true }
  );

  // 2. Detect touch scrolling on the slider (for mobile)
  let touchStartX = 0;
  slider.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  slider.addEventListener(
    'touchmove',
    (e) => {
      const touchDiff = Math.abs(e.touches[0].clientX - touchStartX);
      if (touchDiff > 10) {
        // Only cancel if there's significant horizontal movement
        cancelIntroAnimation();
      }
    },
    { passive: true }
  );

  // 3. Detect arrow key presses
  window.addEventListener('keydown', (e) => {
    // Check if the slider is in the viewport
    const rect = slider.getBoundingClientRect();
    const isInViewport = rect.top <= window.innerHeight && rect.bottom >= 0;

    // Only cancel if slider is visible and arrow keys are pressed
    if (isInViewport && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      cancelIntroAnimation();
    }
  });

  // 4. Detect navigation button clicks (assuming they have a specific class)
  const navigationButtons = document.querySelectorAll(
    '.property-slider-controls button'
  );
  navigationButtons.forEach((button) => {
    button.addEventListener('click', () => {
      cancelIntroAnimation();
    });
  });

  // Set up ScrollTrigger properly
  ScrollTrigger.create({
    trigger: sliderSection,
    start: 'top 80%',
    onEnter: () => {
      animationTimeline.play(0);
    },
  });

  // Fallback to ensure animation plays
  setTimeout(() => {
    // Check if we're past the trigger point already
    const sectionRect = sliderSection.getBoundingClientRect();
    const triggerPoint = window.innerHeight * 0.8;

    if (sectionRect.top < triggerPoint && !animationTimeline.isActive()) {
      animationTimeline.play(0);
    }
  }, 500);

  // Simplified card observation for active state
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.7) {
          // For animation purposes only, no navigation control as it's moved to property-slider-controls.js
        }
      });
    },
    { threshold: 0.7, root: slider }
  );

  // Observe all cards
  cards.forEach((card) => observer.observe(card));

  // Ensure end padding has correct dimensions
  const updateEndPadding = () => {
    const cards = sliderTrack.querySelectorAll('.property-card');
    if (cards.length > 0) {
      const cardWidth = cards[0].offsetWidth;
      const endPadding = sliderTrack.querySelector(
        '.property-slider-padding.end-padding'
      );
      if (endPadding) {
        endPadding.style.width = `${cardWidth}px`;
        endPadding.style.flexBasis = `${cardWidth}px`;
      }
    }
  };

  // Call this when cards are added and on window resize
  updateEndPadding();
  window.addEventListener('resize', updateEndPadding);
}

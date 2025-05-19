let propertyControlsNav,
  propertyControlsWrapper,
  prevPropertyButton,
  nextPropertyButton,
  sliderSection,
  propertySliderDots,
  dotsContainer;
let controlsTimeline = null;
let isAnimating = false;

function initPropertySliderControls() {
  propertyControlsNav = document.querySelector(
    '.property-slider-controls-navigation'
  );
  propertyControlsWrapper = document.querySelector(
    '.property-slider-controls-wrapper'
  );
  prevPropertyButton = document.querySelector('.prev-property');
  nextPropertyButton = document.querySelector('.next-property');
  sliderSection = document.querySelector('.property-slider-section');
  const slider = document.querySelector('.property-slider');

  // Get only the actual property cards, excluding padding elements
  const cards = Array.from(document.querySelectorAll('.property-card'));

  if (!propertyControlsNav || !propertyControlsWrapper || !sliderSection)
    return;

  // Create dots container structure
  createDotsContainer();

  // Generate dots based on cards
  generateDots(cards);

  // Set initial states
  propertyControlsNav.style.display = 'none';
  propertyControlsNav.classList.remove('visible');

  // Set up GSAP initial states
  gsap.set(propertyControlsWrapper, {
    width: '40px',
    height: '40px',
    borderRadius: '10rem',
    scale: 0,
    opacity: 0,
  });

  // Also set initial states for navigation elements to prevent flashing
  if (prevPropertyButton)
    gsap.set(prevPropertyButton, { opacity: 0, visibility: 'hidden' });
  if (nextPropertyButton)
    gsap.set(nextPropertyButton, { opacity: 0, visibility: 'hidden' });
  if (dotsContainer)
    gsap.set(dotsContainer, { opacity: 0, visibility: 'hidden' });

  // Initialize tracking of current card position
  let currentIndex = 0;

  // Track current card position when scrolling
  if (slider) {
    slider.addEventListener('scroll', () => {
      updateNavButtons(slider, cards);
      updateDots(slider, cards);
    });
  }

  // Navigation handlers with direct calls for better responsiveness
  prevPropertyButton.addEventListener('click', () =>
    scrollByCards(-1, slider, cards)
  );
  nextPropertyButton.addEventListener('click', () =>
    scrollByCards(1, slider, cards)
  );

  // Initialize button states and dots
  updateNavButtons(slider, cards);
  updateDots(slider, cards);

  // Set second dot (index 1) as the active dot after initialization
  // Use setTimeout to ensure this happens after the slider is fully initialized
  if (slider && cards.length > 1) {
    setTimeout(() => {
      scrollToCard(1, slider, cards);
    }, 100);
  }

  // Add keyboard navigation for arrow keys
  setupKeyboardNavigation(slider, cards);

  ScrollTrigger.create({
    trigger: '.property-slider-section',
    start: 'top 80%', // Trigger earlier to ensure animation starts before fully in view
    end: 'bottom top',
    // Use more specific markers for when to show/hide controls
    onEnter: () => {
      // Small delay to ensure DOM is ready
      setTimeout(animateControlsEnter, 50);
    },
    onLeave: () => animateControlsExit(),
    onEnterBack: () => {
      // Small delay to ensure DOM is ready
      setTimeout(animateControlsEnter, 50);
    },
    onLeaveBack: () => animateControlsExit(),
    onUpdate: (self) => {
      if (self.isActive && propertyControlsNav.style.display === 'flex') {
        updatePosition();
      }
    },
  });

  window.addEventListener(
    'scroll',
    () => {
      if (propertyControlsNav.style.display === 'flex') {
        updatePosition();
      }
    },
    { passive: true }
  );
}

function createDotsContainer() {
  // Instead of creating a standalone container, add dots to the existing wrapper
  dotsContainer = document.createElement('div');
  dotsContainer.className = 'property-slider-dots-container';

  // Add the separator
  const separator = document.createElement('div');
  separator.className = 'property-controls-separator';

  // Get the controls wrapper and add dots at the beginning
  const wrapper = document.querySelector('.property-slider-controls-wrapper');
  if (wrapper) {
    wrapper.prepend(separator);
    wrapper.prepend(dotsContainer);
  }
}

function generateDots(cards) {
  if (!dotsContainer) return;

  dotsContainer.innerHTML = '';

  // Create a dot for each card
  cards.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.className = 'property-slider-dot';
    dot.dataset.index = index;

    // Add click event to scroll to the card
    dot.addEventListener('click', () => {
      const slider = document.querySelector('.property-slider');
      const cards = Array.from(document.querySelectorAll('.property-card'));
      scrollToCard(index, slider, cards);
    });

    dotsContainer.appendChild(dot);
  });
}

function updateDots(slider, cards) {
  if (!dotsContainer || !slider || !cards.length) return;

  // Find which card is most centered in the view
  const sliderCenter = slider.offsetWidth / 2;
  let closestIndex = 0;
  let minDistance = Infinity;

  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const sliderRect = slider.getBoundingClientRect();
    const cardCenter = rect.left + rect.width / 2 - sliderRect.left;
    const distance = Math.abs(cardCenter - sliderCenter);

    if (distance < minDistance) {
      minDistance = distance;
      closestIndex = index;
    }
  });

  // Update active dot
  const dots = Array.from(dotsContainer.children);
  dots.forEach((dot, index) => {
    dot.classList.toggle('active', index === closestIndex);
  });

  // If active dot exists, center it in the container
  const activeDot = dotsContainer.querySelector('.property-slider-dot.active');
  if (activeDot) {
    const dotRect = activeDot.getBoundingClientRect();
    const containerRect = dotsContainer.getBoundingClientRect();
    const dotWidth = dotRect.width;
    const containerWidth = containerRect.width;

    // Calculate the target scroll position to center the active dot
    const targetScrollLeft =
      activeDot.offsetLeft - containerWidth / 2 + dotWidth / 2;

    // Smoothly scroll to center the active dot
    gsap.to(dotsContainer, {
      scrollLeft: targetScrollLeft,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: true,
    });
  }
}

function updateNavButtons(slider, cards) {
  if (!slider || !cards.length) return;

  // Find which card is most centered in the view
  const sliderCenter = slider.offsetWidth / 2;
  let closestIndex = 0;
  let minDistance = Infinity;

  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const sliderRect = slider.getBoundingClientRect();
    const cardCenter = rect.left + rect.width / 2 - sliderRect.left;
    const distance = Math.abs(cardCenter - sliderCenter);

    if (distance < minDistance) {
      minDistance = distance;
      closestIndex = index;
    }
  });

  // Update button states - now fully accounting for end padding
  prevPropertyButton.disabled = closestIndex === 0;
  nextPropertyButton.disabled = closestIndex === cards.length - 1;
  prevPropertyButton.classList.toggle('disabled', closestIndex === 0);
  nextPropertyButton.classList.toggle(
    'disabled',
    closestIndex === cards.length - 1
  );
}

function scrollToCard(index, slider, cards) {
  if (!slider || !cards) return;
  if (index >= 0 && index < cards.length) {
    // Temporarily disable snap for smoother animation
    slider.style.scrollSnapType = 'none';

    const targetCard = cards[index];
    const cardWidth = targetCard.offsetWidth;
    const cardRect = targetCard.getBoundingClientRect();
    const sliderRect = slider.getBoundingClientRect();

    // Calculate scroll position to center the card
    const scrollLeft =
      slider.scrollLeft +
      (cardRect.left - sliderRect.left) -
      (slider.offsetWidth - cardWidth) / 2;

    // Use GSAP with short duration for faster response
    gsap.to(slider, {
      scrollLeft: scrollLeft,
      duration: 0.35,
      ease: 'power1.out',
      overwrite: 'auto',
      onComplete: () => {
        // Re-enable snap
        slider.style.scrollSnapType = 'x mandatory';
        updateNavButtons(slider, cards);
        updateDots(slider, cards);
      },
    });
  }
}

// Function to handle scrolling by a number of cards
function scrollByCards(count, slider, cards) {
  if (!slider || !cards) return;

  // Find current card
  const sliderCenter = slider.offsetWidth / 2;
  let currentIndex = 0;
  let minDistance = Infinity;

  cards.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const sliderRect = slider.getBoundingClientRect();
    const cardCenter = rect.left + rect.width / 2 - sliderRect.left;
    const distance = Math.abs(cardCenter - sliderCenter);

    if (distance < minDistance) {
      minDistance = distance;
      currentIndex = index;
    }
  });

  const newIndex = Math.max(
    0,
    Math.min(cards.length - 1, currentIndex + count)
  );
  if (newIndex !== currentIndex) {
    scrollToCard(newIndex, slider, cards);
  }
}

function updatePosition() {
  const sectionRect = sliderSection.getBoundingClientRect();

  if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
    if (!isAnimating) animateControlsExit();
    return;
  }

  // Use a percentage of the viewport height for responsiveness
  const bottomThreshold = window.innerHeight * 0.4;

  // Check if section is at the top of viewport - set top position if so
  if (sectionRect.top + 128 > 0) {
    // 128px offset similar to map-legend
    setTopPosition();
  } else if (sectionRect.bottom <= bottomThreshold) {
    setBottomPosition();
  } else {
    setFixedPosition();
  }
}

function setFixedPosition() {
  propertyControlsNav.classList.add('fixed');
  propertyControlsNav.classList.remove('absolute');
  propertyControlsNav.style.top = 'calc(20px + 3rem)'; // Position 20px from header
  propertyControlsNav.style.bottom = 'auto';
  // Remove right positioning since we're using transform: translateX(-50%)
}

function setTopPosition() {
  propertyControlsNav.classList.remove('fixed');
  propertyControlsNav.classList.add('absolute');
  propertyControlsNav.style.top = 'calc(11rem + 20px)'; // Match map-legend positioning
  propertyControlsNav.style.bottom = 'auto';
  // Remove right positioning since we're using transform: translateX(-50%)
}

function setBottomPosition() {
  propertyControlsNav.classList.remove('fixed');
  propertyControlsNav.classList.add('absolute');
  propertyControlsNav.style.top = 'auto';
  propertyControlsNav.style.bottom = '8rem';
  // Remove right positioning since we're using transform: translateX(-50%)
}

function animateControlsEnter() {
  if (!propertyControlsNav || !propertyControlsWrapper) return;

  if (controlsTimeline) {
    controlsTimeline.kill();
  }
  isAnimating = true;

  // 1. First set the display property to make it visible
  propertyControlsNav.style.display = 'flex';
  propertyControlsNav.classList.add('visible');

  setFixedPosition();

  // 2. Reset CSS variables to initial state
  propertyControlsWrapper.classList.remove('gradient-active');

  // Ensure all elements start at the correct state
  gsap.set(propertyControlsWrapper, {
    scale: 0,
    opacity: 0,
    width: '40px',
    height: '40px',
    borderRadius: '10rem',
    clearProps: 'visibility', // Ensure wrapper is visible
  });

  // Explicitly set visibility and opacity for the interactive elements
  // This is critical for reliable animations
  gsap.set([prevPropertyButton, nextPropertyButton, dotsContainer], {
    opacity: 0,
    visibility: 'hidden',
  });

  // Force a browser reflow
  void propertyControlsNav.offsetWidth;

  // 3. Set the CSS variables directly on the wrapper and navigation elements
  propertyControlsNav.style.setProperty('--controls-bg-opacity', '1');
  propertyControlsNav.style.setProperty('--controls-glow-opacity', '0.8');
  propertyControlsNav.style.setProperty('--controls-glow-spread', '25px');
  propertyControlsNav.style.setProperty(
    '--controls-glow-color',
    'rgba(226, 64, 122, 0.8)'
  );

  // Match timing from map-legend
  const expansionDuration = 0.85;
  const gradientFadeDuration = expansionDuration * 0.75;
  const glowFadeDuration = gradientFadeDuration * 0.5;
  const controlsDuration = 0.45; // Slightly faster for snappier appearance

  controlsTimeline = gsap
    .timeline({
      onComplete: () => {
        isAnimating = false;
        updatePosition();

        // Safety check - ensure all elements are fully visible
        gsap.set([prevPropertyButton, nextPropertyButton, dotsContainer], {
          opacity: 1,
          visibility: 'visible',
        });
      },
      onStart: () => {
        // Force fixed position on animation start
        setFixedPosition();
      },
    })
    // Step 1: Initial appearance as a glowing gradient circle with a subtle pop
    .to(propertyControlsWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
    })

    // Step 2: Brief pause to show the gradient effect
    .to({}, { duration: 0.15 })

    // Step 3: Expansion phase - All related animations are properly synchronized
    // Start expansion of the wrapper
    .to(
      propertyControlsWrapper,
      {
        width: 'auto',
        height: 'auto',
        borderRadius: '3rem',
        duration: expansionDuration,
        ease: 'power2.inOut',
      },
      'expand'
    )

    // Fade the glow during expansion
    .to(
      propertyControlsNav,
      {
        '--controls-glow-opacity': 0,
        '--controls-glow-spread': '0px',
        duration: glowFadeDuration,
        ease: 'power2.out',
      },
      'expand'
    )

    // Fade the gradient during expansion
    .to(
      propertyControlsNav,
      {
        '--controls-bg-opacity': 0,
        duration: gradientFadeDuration,
        ease: 'power2.out',
      },
      'expand'
    )

    // Step 4: Show the controls once container is expanded enough
    // Create a label at a specific point for more reliable timing
    .addLabel('revealControls', '-=0.3')

    // Make elements visible before animating them (critical step!)
    .set(
      [prevPropertyButton, nextPropertyButton, dotsContainer],
      { visibility: 'visible' },
      'revealControls'
    )

    // Fade in ALL controls at exactly the same time with the same duration
    // This ensures perfect synchronization
    .to(
      [dotsContainer, prevPropertyButton, nextPropertyButton],
      {
        opacity: 1,
        duration: controlsDuration,
        ease: 'power2.out',
      },
      'revealControls+=0.05'
    );
}

function animateControlsExit() {
  if (
    !propertyControlsNav ||
    !propertyControlsWrapper ||
    propertyControlsNav.style.display !== 'flex'
  )
    return;

  if (controlsTimeline) controlsTimeline.kill();
  isAnimating = true;

  const controlsFadeDuration = 0.35; // Fast exit fade

  controlsTimeline = gsap
    .timeline({
      onComplete: () => {
        propertyControlsNav.style.display = 'none';
        isAnimating = false;

        // Safety cleanup - ensure elements are properly hidden
        gsap.set([prevPropertyButton, nextPropertyButton, dotsContainer], {
          opacity: 0,
          visibility: 'hidden',
        });
      },
    })
    // Step 1: First fade out all interactive elements together at EXACTLY the same time
    .to(
      [dotsContainer, prevPropertyButton, nextPropertyButton],
      {
        opacity: 0,
        duration: controlsFadeDuration,
        ease: 'power1.in',
        overwrite: 'auto',
      },
      0
    )

    // Step 2: After controls are faded, hide them completely and collapse the wrapper
    .addLabel('hideControls', `+=${controlsFadeDuration}`)

    // Hide elements completely after fade out
    .set(
      [dotsContainer, prevPropertyButton, nextPropertyButton],
      { visibility: 'hidden' },
      'hideControls'
    )

    // Collapse the wrapper to a circle
    .to(
      propertyControlsWrapper,
      {
        width: '40px',
        height: '40px',
        borderRadius: '10rem',
        duration: 0.4,
        ease: 'power2.inOut',
      },
      'hideControls'
    )

    // Step 3: Finally fade out the circle wrapper completely
    .to(propertyControlsWrapper, {
      scale: 0,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
    });
}

/**
 * Sets up keyboard navigation for the property slider
 * @param {HTMLElement} slider - The slider element
 * @param {Array} cards - Array of card elements
 */
function setupKeyboardNavigation(slider, cards) {
  // Remove any existing listeners first to avoid duplicates
  window.removeEventListener('keydown', handleKeyDown);

  // Create a handler function that has access to slider and cards
  function handleKeyDown(e) {
    // Only proceed if the slider is in viewport
    if (!isSliderVisible()) return;

    if (e.key === 'ArrowLeft') {
      scrollByCards(-1, slider, cards);
      // Simulate button press effect
      if (prevPropertyButton && !prevPropertyButton.disabled) {
        animateButtonPress(prevPropertyButton);
      }
      e.preventDefault(); // Prevent page scrolling
    } else if (e.key === 'ArrowRight') {
      scrollByCards(1, slider, cards);
      // Simulate button press effect
      if (nextPropertyButton && !nextPropertyButton.disabled) {
        animateButtonPress(nextPropertyButton);
      }
      e.preventDefault(); // Prevent page scrolling
    }
  }

  // Add the event listener to the window
  window.addEventListener('keydown', handleKeyDown);
}

/**
 * Checks if the property slider is visible in the viewport
 * @returns {boolean} - True if slider is visible
 */
function isSliderVisible() {
  if (!sliderSection) return false;

  const rect = sliderSection.getBoundingClientRect();

  // Consider the slider visible if any part of it is in the viewport
  return (
    rect.top < window.innerHeight &&
    rect.bottom > 0 &&
    propertyControlsNav &&
    propertyControlsNav.style.display === 'flex'
  );
}

/**
 * Animates a button press effect
 * @param {HTMLElement} button - The button to animate
 */
function animateButtonPress(button) {
  // Add a brief scale animation to simulate button press
  gsap
    .timeline()
    .to(button, { scale: 0.9, duration: 0.1 })
    .to(button, { scale: 1, duration: 0.1 });
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap === 'undefined') return;
  setTimeout(() => {
    initPropertySliderControls();
    refreshAnimations(); // Ensure clean initial state
  }, 300);
});

// Reset animations on resize for better responsiveness
window.addEventListener('resize', () => {
  if (typeof gsap === 'undefined') return;
  refreshAnimations();
});

// Add this helper function to ensure animations are initialized properly
function refreshAnimations() {
  // Kill any existing timeline
  if (controlsTimeline) controlsTimeline.kill();

  // Reset all elements to their initial state
  if (propertyControlsNav) {
    propertyControlsNav.style.display = 'none';
    propertyControlsNav.classList.remove('visible');
  }

  if (propertyControlsWrapper) {
    gsap.set(propertyControlsWrapper, {
      width: '40px',
      height: '40px',
      borderRadius: '10rem',
      scale: 0,
      opacity: 0,
    });
  }

  if (prevPropertyButton)
    gsap.set(prevPropertyButton, { opacity: 0, visibility: 'hidden' });
  if (nextPropertyButton)
    gsap.set(nextPropertyButton, { opacity: 0, visibility: 'hidden' });
  if (dotsContainer)
    gsap.set(dotsContainer, { opacity: 0, visibility: 'hidden' });
}

export { initPropertySliderControls };

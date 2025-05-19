// DOM elements - exported for sharing with tabs-content
export const elements = {
  tabButtons: null,
  tabContents: null,
  tabIndicator: null,
  tabNav: null,
  tabWrapper: null,
  // removed tabPlaceholder
  accordionSection: null,
};

// Animation state tracking - exported for sharing
export const animState = {
  currentAnimation: null,
  isAnimating: false,
  direction: null, // 'in' or 'out'
  progress: 0,
};

// Removed setTopPosition and updateTabPosition functions

/**
 * Creates a reversible animation timeline
 * @param {String} direction - 'in' or 'out'
 * @param {Number} startProgress - Progress to start from (0-1)
 * @returns {Object} GSAP timeline
 */
function createAnimationTimeline(direction, startProgress = 0) {
  const timeline = gsap.timeline({
    paused: true,
    onUpdate: () => {
      animState.progress = timeline.progress();
    },
    onComplete: () => {
      animState.isAnimating = false;
      animState.currentAnimation = null;

      // Final state management
      if (direction === 'in') {
        gsap.set(elements.tabWrapper, { overflow: 'visible' });
      } else if (direction === 'out') {
        // Simplified exit logic
        elements.tabNav.style.opacity = '0';
      }
    },
  });

  // Get the active tab for indicator positioning
  const activeTab = document.querySelector('.tab-button.active');

  if (direction === 'in') {
    // Make sure tab is visible before animating in
    elements.tabNav.style.opacity = '1';

    // Set up the initial CSS variable values for the gradient and glow
    // IMPORTANT: Match map-legend.js CSS variable approach
    elements.tabNav.style.setProperty('--tab-bg-opacity', '1');
    elements.tabNav.style.setProperty('--tab-glow-opacity', '0.8');
    elements.tabNav.style.setProperty('--tab-glow-spread', '25px');
    elements.tabNav.style.setProperty(
      '--tab-glow-color',
      'rgba(226, 64, 122, 0.8)'
    );

    // Force a reflow to ensure CSS variables are applied before animation
    void elements.tabNav.offsetWidth;

    // Set initial states for "in" animation
    gsap.set(elements.tabWrapper, { overflow: 'hidden' });

    if (activeTab && elements.tabIndicator) {
      // Determine if active tab is on left or right side
      const isLeftTab = activeTab === elements.tabButtons[0];

      // Calculate the center of the tab wrapper
      const tabCenter = elements.tabWrapper.offsetWidth / 2;
      const finalWidth = activeTab.offsetWidth;
      const initialWidth = finalWidth * 0.75; // Start at 75% of final width
      let startX;

      // Position the indicator for animation start
      gsap.set(elements.tabIndicator, {
        width: initialWidth,
        x: startX,
        opacity: 0,
      });
    }

    const expansionDuration = 0.85;
    const gradientFadeDuration = expansionDuration * 0.75;
    const glowFadeDuration = gradientFadeDuration * 0.5;

    // Build the timeline for a seamless transition
    timeline
      // First appear as a glowing gradient circle with a subtle pop
      .to(elements.tabWrapper, {
        scale: 1,
        opacity: 1,
        duration: 0.4,
        ease: 'back.out(1.7)',
      })
      // Brief pause to show the gradient effect
      .to({}, { duration: 0.15 })
      // Start expansion of the tab wrapper
      .to(
        elements.tabWrapper,
        {
          width: 'auto',
          height: 'auto',
          borderRadius: '3rem',
          duration: expansionDuration,
          ease: 'power2.inOut',
        },
        'expand'
      )

      // IMPORTANT: Target ONLY the CSS variables with separate .to() calls
      // First, fade the glow
      .to(
        elements.tabNav,
        {
          '--tab-glow-opacity': 0,
          '--tab-glow-spread': '0px',
          duration: glowFadeDuration,
          ease: 'power2.out',
        },
        'expand'
      )

      // Then fade the gradient (this makes the frosted glass appear)
      .to(
        elements.tabNav,
        {
          '--tab-bg-opacity': 0,
          duration: gradientFadeDuration,
          ease: 'power2.out',
        },
        'expand'
      )
      .addLabel('containerExpanded', '-=0.2');

    if (activeTab) {
      // Determine if active tab is on left or right side
      const isLeftTab = activeTab === elements.tabButtons[0];

      // Calculate the center point and initial width
      const tabCenter = elements.tabWrapper.offsetWidth / 2;
      const finalWidth = activeTab.offsetWidth;
      const initialWidth = finalWidth; // Start at 75% of final width

      // Adjust starting position based on which tab is active
      let startX;
      if (isLeftTab) {
        // Start from right of center when going to left tab
        startX = tabCenter + initialWidth * 0.5;
      } else {
        // Start from left of center when going to right tab
        startX = tabCenter - initialWidth * 0.5;
      }

      timeline.fromTo(
        elements.tabIndicator,
        {
          width: initialWidth,
          x: startX,
          opacity: 0,
        },
        {
          width: activeTab.offsetWidth,
          x: activeTab.offsetLeft, // Move to correct tab position
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
        },
        'containerExpanded'
      );
    }

    timeline.to(
      elements.tabButtons,
      {
        opacity: 1,
        duration: 0.5,
        stagger: 0.05,
        ease: 'power2.out',
      },
      'containerExpanded'
    );
  } else if (direction === 'out') {
    // Build the timeline for exit animation - match map-legend.js exactly
    timeline
      .to([elements.tabButtons, elements.tabIndicator], {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
      })
      .addLabel('buttonsGone', '+=0.1')
      .to(
        elements.tabWrapper,
        {
          width: '40px',
          height: '40px',
          borderRadius: '10rem',
          duration: 0.6,
          ease: 'power2.inOut',
        },
        'buttonsGone'
      )
      .to(elements.tabWrapper, {
        scale: 0,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
      });
  }

  // Set the initial progress if we're not starting from the beginning
  if (startProgress > 0) {
    timeline.progress(startProgress);
  }

  return timeline;
}

// Keep startNewAnimation and handleAnimationTransition as they are

/**
 * Starts a new animation with proper state management
 * @param {String} direction - 'in' or 'out'
 * @param {Number} startProgress - Progress to start from (0-1)
 */
function startNewAnimation(direction, startProgress = 0) {
  animState.isAnimating = true;
  animState.direction = direction;

  // Create and store the new animation
  animState.currentAnimation = createAnimationTimeline(
    direction,
    startProgress
  );

  // Play the animation
  animState.currentAnimation.play();
}

/**
 * Handles transitions between animations with proper state management
 * @param {String} newDirection - 'in' or 'out'
 */
function handleAnimationTransition(newDirection) {
  // If no animation is currently running, just start the new one
  if (!animState.isAnimating || animState.currentAnimation === null) {
    startNewAnimation(newDirection);
    return;
  }

  // If we're already animating in the same direction, do nothing
  if (animState.direction === newDirection) {
    return;
  }

  // We need to transition from one animation to the other
  const currentProgress = animState.progress;

  // Kill the current animation but remember its progress
  if (animState.currentAnimation) {
    animState.currentAnimation.kill();
  }

  // If we're switching from out to in (in has priority)
  if (newDirection === 'in' && animState.direction === 'out') {
    // Create a new timeline starting from the inverse of the current progress
    startNewAnimation(newDirection, 1 - currentProgress);
  }
  // If switching from in to out
  else if (newDirection === 'out' && animState.direction === 'in') {
    // Start the out animation from where the in animation was
    startNewAnimation(newDirection, currentProgress);
  }
}

/**
 * Animates the tab navigation into view with smooth transitions
 * @returns {Promise} A promise that resolves when the animation completes
 */
export function animateTabEnter() {
  return new Promise((resolve) => {
    // Always ensure tab is visible before animation
    elements.tabNav.style.display = 'flex';
    elements.tabNav.style.opacity = '1';

    // Prioritize the "in" animation
    handleAnimationTransition('in');

    // Resolve once the animation is complete or after a timeout
    const checkComplete = () => {
      if (!animState.isAnimating || animState.direction !== 'in') {
        resolve();
      } else {
        setTimeout(checkComplete, 100);
      }
    };

    checkComplete();
  });
}

/**
 * Animates the tab navigation out of view with smooth transitions
 * @returns {Promise} A promise that resolves when the animation completes
 */
export function animateTabExit() {
  return new Promise((resolve) => {
    // FIX: Add a guard check to prevent recursive calls
    if (animState.isAnimating && animState.direction === 'out') {
      resolve();
      return;
    }

    // Only start exit animation if we're not already prioritizing an entrance
    handleAnimationTransition('out');

    // Resolve once the animation is complete or after a timeout
    const checkComplete = () => {
      if (!animState.isAnimating || animState.direction !== 'out') {
        resolve();
      } else {
        setTimeout(checkComplete, 100);
      }
    };

    checkComplete();
  });
}

/**
 * Initialize tab core functionality
 */
export function initTabsCore() {
  // Initialize DOM elements
  elements.tabButtons = document.querySelectorAll('.tab-button');
  elements.tabContents = document.querySelectorAll('[data-tab-content]');
  elements.tabIndicator = document.querySelector('.tab-indicator');
  elements.tabNav = document.querySelector('.tab-navigation');
  elements.tabWrapper = document.querySelector('.tab-wrapper');
  elements.accordionSection = document.querySelector('.accordion-section');

  // Set initial indicator width and position
  if (elements.tabIndicator && elements.tabButtons.length > 0) {
    const activeTab = document.querySelector('.tab-button.active');
    if (activeTab) {
      // Force the initial tab to be investors type if it's the first tab
      if (activeTab === elements.tabButtons[0]) {
        activeTab.setAttribute('data-type', 'investors');
      }

      // Add data-active-tab attribute for styling
      const activeType = activeTab.getAttribute('data-type') || 'investors';
      elements.tabIndicator.setAttribute('data-active-tab', activeType);

      elements.tabIndicator.style.width = `${activeTab.offsetWidth}px`;
      elements.tabIndicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
      elements.tabIndicator.style.opacity = '1';
    }
  }

  // Keep ScrollTrigger for visibility animations
  ScrollTrigger.create({
    trigger: '.accordion-section',
    start: 'top 20%',
    end: 'bottom 10%',
    onEnter: () => animateTabEnter(),
    onLeave: () => animateTabExit(),
    onEnterBack: () => animateTabEnter(),
    onLeaveBack: () => animateTabExit(),
    // Remove onUpdate handler that called updateTabPosition
  });

  // Instead of adding click handlers, observe changes to active class
  // This won't interfere with existing click handlers
  if (elements.tabButtons.length > 0) {
    // Watch all tab buttons for class changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === 'attributes' &&
          mutation.attributeName === 'class'
        ) {
          const button = mutation.target;
          // Check if this button just became active
          if (button.classList.contains('active')) {
            const clickedType =
              button.getAttribute('data-type') || 'realestate';

            // Update indicator visuals without affecting functionality
            if (elements.tabIndicator) {
              elements.tabIndicator.setAttribute(
                'data-active-tab',
                clickedType
              );

              // Animate the indicator
              gsap.to(elements.tabIndicator, {
                x: button.offsetLeft,
                width: button.offsetWidth,
                duration: 0.6,
                ease: 'expo.out',
              });
            }
          }
        }
      });
    });

    // Apply data-type attributes if missing - ensure first tab is always investors
    elements.tabButtons.forEach((button, index) => {
      if (!button.hasAttribute('data-type')) {
        button.setAttribute(
          'data-type',
          index === 0 ? 'investors' : 'realestate'
        );
      } else if (index === 0) {
        // Force the first tab to always be investors
        button.setAttribute('data-type', 'investors');
      }

      // Start observing each button
      observer.observe(button, { attributes: true });
    });
  }
}

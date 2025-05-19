/**
 * FloatingContainer - A reusable component for creating floating containers
 * with smooth animations, gradient popout effects, and scroll-aware positioning
 */

class FloatingContainer {
  /**
   * Creates a new floating container instance
   * @param {Object} options - Configuration options
   * @param {string} options.containerSelector - CSS selector for the section containing this floating element
   * @param {string} options.floatingElementId - ID to assign to the created floating container (without #)
   * @param {string} options.parentSelector - CSS selector for the parent element to append the floating container to
   * @param {number} options.expandedWidth - Width in pixels when expanded (or 'auto')
   * @param {string} options.position - Position when docked ('top' or 'bottom')
   * @param {number} options.offset - Offset in pixels from the docking position
   * @param {string} options.html - HTML content to place inside the floating container
   */
  constructor(options) {
    // Store configuration
    this.options = {
      containerSelector: options.containerSelector,
      floatingElementId: options.floatingElementId || 'floating-container',
      parentSelector: options.parentSelector,
      expandedWidth: options.expandedWidth || 'auto',
      position: options.position || 'bottom',
      offset: options.offset || 20,
      html: options.html || '',
    };

    // DOM elements - will be set during initialization
    this.elements = {
      containerSection: null,
      floatingNav: null,
      floatingWrapper: null,
      placeholder: null,
    };

    // Animation state tracking
    this.animState = {
      currentAnimation: null,
      isAnimating: false,
      direction: null, // 'in' or 'out'
      progress: 0,
    };

    // CSS custom properties for styling
    this.cssVars = {
      gradientBlue: '#4285f4',
      gradientPurple: '#a142f4',
      gradientPink: '#e6427a',
      gradientOrange: '#fb6b14',
    };
    
    // Bind methods to this instance
    this._handleScroll = this._handleScroll.bind(this);
    this._handleResize = this._handleResize.bind(this);
    this.updatePosition = this.updatePosition.bind(this);
    this.animateEnter = this.animateEnter.bind(this);
    this.animateExit = this.animateExit.bind(this);
  }

  /**
   * Initialize the floating container
   * @returns {FloatingContainer} This instance for chaining
   */
  init() {
    // Find the container section
    this.elements.containerSection = document.querySelector(this.options.containerSelector);
    
    // If container section doesn't exist, log error and exit
    if (!this.elements.containerSection) {
      console.error(`FloatingContainer: Container section not found with selector "${this.options.containerSelector}"`);
      return this;
    }

    // Create the floating container element
    this._createFloatingElement();
    
    // Set initial state (hidden)
    this._setInitialState();
    
    // Set up intersection observer for visibility detection
    this._setupIntersectionObserver();
    
    // Add event listeners
    this._setupEventListeners();

    return this;
  }

  /**
   * Create the floating container element and append it to the DOM
   * @private
   */
  _createFloatingElement() {
    // Create floating nav element
    const floatingNav = document.createElement('div');
    floatingNav.id = this.options.floatingElementId;
    floatingNav.className = 'floating-container';
    
    // Set up CSS variables for styling
    floatingNav.style.setProperty('--gradient-blue', this.cssVars.gradientBlue);
    floatingNav.style.setProperty('--gradient-purple', this.cssVars.gradientPurple);
    floatingNav.style.setProperty('--gradient-pink', this.cssVars.gradientPink);
    floatingNav.style.setProperty('--gradient-orange', this.cssVars.gradientOrange);
    floatingNav.style.setProperty('--tab-bg-gradient', 'linear-gradient(135deg, var(--gradient-blue), var(--gradient-purple), var(--gradient-pink), var(--gradient-orange))');
    floatingNav.style.setProperty('--tab-bg-color', 'rgba(255, 255, 255, 0.1)');
    floatingNav.style.setProperty('--tab-bg-opacity', '1');
    floatingNav.style.setProperty('--tab-glow-opacity', '0');
    floatingNav.style.setProperty('--tab-glow-spread', '0px');
    floatingNav.style.setProperty('--tab-glow-color', 'rgba(226, 64, 122, 0.8)');
    
    // Create the wrapper for the floating content
    const wrapper = document.createElement('div');
    wrapper.className = 'floating-wrapper';
    wrapper.innerHTML = this.options.html;
    
    // Append wrapper to floating nav
    floatingNav.appendChild(wrapper);
    
    // Find the parent element to append the floating container to
    const parent = document.querySelector(this.options.parentSelector) || this.elements.containerSection;
    
    // Create placeholder to prevent layout jumps
    const placeholder = document.createElement('div');
    placeholder.className = 'floating-placeholder';
    parent.appendChild(placeholder);
    
    // Append floating nav to parent
    parent.appendChild(floatingNav);
    
    // Store references to DOM elements
    this.elements.floatingNav = floatingNav;
    this.elements.floatingWrapper = wrapper;
    this.elements.placeholder = placeholder;
  }

  /**
   * Set the initial state of the floating container (hidden)
   * @private
   */
  _setInitialState() {
    if (!this.elements.floatingNav) return;
    
    // Hide floating nav initially
    this.elements.floatingNav.style.display = 'none';
    this.elements.floatingNav.style.opacity = '0';
    
    // Set initial state for the wrapper
    gsap.set(this.elements.floatingWrapper, {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      scale: 0,
      opacity: 0,
    });
  }

  /**
   * Set up the intersection observer for visibility detection
   * @private
   */
  _setupIntersectionObserver() {
    // Create an intersection observer to detect when the section is visible
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const sectionEntry = entries[0];
        if (sectionEntry.isIntersecting) {
          // Section is at least partially visible, show floating element
          if (this.elements.floatingNav.style.display === 'none' && !this.animState.isAnimating) {
            this.animateEnter().then(this.updatePosition);
          } else {
            // Update position immediately if already visible
            this.updatePosition();
          }
        } else {
          // Section is completely out of view, hide floating element
          if (this.elements.floatingNav.style.display !== 'none' && 
              (!this.animState.isAnimating || this.animState.direction !== 'out')) {
            this.animateExit();
          }
        }
      },
      {
        threshold: 0,
        rootMargin: '400px 0px', // Additional margin for earlier detection
      }
    );
    
    // Start observing the container section
    sectionObserver.observe(this.elements.containerSection);
  }

  /**
   * Set up event listeners for scroll and resize events
   * @private
   */
  _setupEventListeners() {
    // Add ScrollTrigger for more precise control
    ScrollTrigger.create({
      trigger: this.options.containerSelector,
      start: 'top 50%',
      end: 'bottom 10%',
      onEnter: () => {
        this.animateEnter().then(this.updatePosition);
      },
      onLeave: () => {
        this.animateExit();
      },
      onEnterBack: () => {
        this.animateEnter().then(this.updatePosition);
      },
      onLeaveBack: () => {
        this.animateExit();
      },
      onUpdate: (self) => {
        if (self.progress > 0 && self.progress < 1) {
          // We're within the section - update position immediately
          this.updatePosition();
        } else if (this.elements.floatingNav.style.display !== 'none') {
          // We're outside section boundaries - ensure container exits
          if (!this.animState.isAnimating || this.animState.direction !== 'out') {
            this.animateExit();
          }
        }
      },
    });

    // More responsive scroll event listener for immediate boundary detection
    window.addEventListener('scroll', this._handleScroll, { passive: true });

    // Handle window resize events
    window.addEventListener('resize', this._handleResize, { passive: true });

    // Add a safety check to ensure container doesn't get stuck when page is scrolled rapidly
    const checkVisibility = () => {
      if (
        this.elements.floatingNav.style.display === 'flex' &&
        this.elements.floatingNav.style.opacity > 0
      ) {
        const sectionRect = this.elements.containerSection.getBoundingClientRect();

        // If section is completely out of viewport, hide container
        if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
          if (!this.animState.isAnimating || this.animState.direction !== 'out') {
            this.animateExit();
          }
        }
      }

      // Continue checking every second
      setTimeout(checkVisibility, 1000);
    };

    // Start visibility checking
    checkVisibility();
  }

  /**
   * Handle scroll events to update container position
   * @private
   */
  _handleScroll() {
    // Check if floating container is visible
    if (
      this.elements.floatingNav.style.display === 'flex' &&
      this.elements.floatingNav.style.opacity > 0
    ) {
      // Get current positions to check boundaries
      const sectionRect = this.elements.containerSection.getBoundingClientRect();
      const navRect = this.elements.floatingNav.getBoundingClientRect();
      const navHeight = navRect.height;
      const viewportTop = 0;

      // Immediate response for top boundary
      if (sectionRect.top > viewportTop) {
        this._setTopPosition();
      }
      // Immediate response for bottom boundary
      else if (sectionRect.bottom < viewportTop + navHeight + 60) {
        this._setBottomPosition();
      }
      // Check if completely out of view
      else if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
        // Make sure we're not already animating out
        if (!this.animState.isAnimating || this.animState.direction !== 'out') {
          this.animateExit();
        }
      }
      // If we're within the section, use fixed positioning
      else {
        this._setFixedPosition();
      }
    }
  }

  /**
   * Handle window resize events
   * @private
   */
  _handleResize() {
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
    }

    this.resizeTimeout = setTimeout(() => {
      // Only update position if floating container is visible and not animating
      if (
        this.elements.floatingNav.style.display === 'flex' &&
        this.elements.floatingNav.style.opacity > 0 &&
        !this.animState.isAnimating
      ) {
        this.updatePosition();
      }
    }, 100);
  }

  /**
   * Set fixed position for the floating container
   * @private
   */
  _setFixedPosition() {
    this.elements.floatingNav.classList.add('fixed');
    this.elements.floatingNav.classList.remove('absolute');
    this.elements.placeholder.classList.add('active');
    
    if (this.options.position === 'top') {
      this.elements.floatingNav.style.top = `${this.options.offset}px`;
      this.elements.floatingNav.style.bottom = 'auto';
    } else {
      this.elements.floatingNav.style.top = 'auto';
      this.elements.floatingNav.style.bottom = `${this.options.offset}px`;
    }
  }

  /**
   * Set bottom position for the floating container
   * @private
   */
  _setBottomPosition() {
    this.elements.floatingNav.classList.remove('fixed');
    this.elements.floatingNav.classList.add('absolute');
    this.elements.placeholder.classList.add('active');
    this.elements.floatingNav.style.top = 'auto';
    this.elements.floatingNav.style.bottom = `${this.options.offset}px`;
  }

  /**
   * Set top position for the floating container
   * @private
   */
  _setTopPosition() {
    this.elements.floatingNav.classList.remove('fixed');
    this.elements.floatingNav.classList.add('absolute');
    this.elements.placeholder.classList.add('active');
    this.elements.floatingNav.style.top = `${this.options.offset}px`;
    this.elements.floatingNav.style.bottom = 'auto';
  }

  /**
   * Update the floating container position based on section boundaries
   * @public
   */
  updatePosition() {
    // Only apply position constraints if the floating container is visible
    if (
      !this.elements.floatingNav.style.display ||
      this.elements.floatingNav.style.display === 'none'
    ) return;

    // Get section and floating container dimensions
    const sectionRect = this.elements.containerSection.getBoundingClientRect();
    const navRect = this.elements.floatingNav.getBoundingClientRect();
    const navHeight = navRect.height;
    const viewportTop = 0;
    const sectionTop = sectionRect.top;
    const sectionBottom = sectionRect.bottom;

    // If section is completely out of viewport, hide container
    if (sectionBottom <= 0 || sectionTop >= window.innerHeight) {
      if (!this.animState.isAnimating) {
        this.animateExit();
      } else if (this.animState.direction !== 'out') {
        this._handleAnimationTransition('out');
      }
      return;
    }

    // If scrolled past the top boundary of the section
    if (sectionTop > viewportTop) {
      this._setTopPosition();
      return;
    }
    // If scrolled past the bottom boundary of the section
    else if (sectionBottom < viewportTop + navHeight + this.options.offset) {
      this._setBottomPosition();
      return;
    }

    // Only use fixed positioning when safely within the section
    this._setFixedPosition();
  }

  /**
   * Creates a reversible animation timeline for the floating container
   * @param {String} direction - 'in' or 'out'
   * @param {Number} startProgress - Progress to start from (0-1)
   * @returns {Object} GSAP timeline
   * @private
   */
  _createAnimationTimeline(direction, startProgress = 0) {
    // Create the animation timeline
    const timeline = gsap.timeline({
      paused: true,
      onUpdate: () => {
        this.animState.progress = timeline.progress();
      },
      onComplete: () => {
        this.animState.isAnimating = false;
        this.animState.currentAnimation = null;

        // Final state management
        if (direction === 'in') {
          gsap.set(this.elements.floatingWrapper, { overflow: 'visible' });
          this.updatePosition();
        } else if (direction === 'out') {
          this.elements.floatingNav.classList.remove('fixed');
          this.elements.placeholder.classList.remove('active');
          this.elements.floatingNav.style.display = 'none';
        }
      },
    });

    if (direction === 'in') {
      // Make sure floating container is visible before animating in
      if (this.elements.floatingNav.style.display === 'none') {
        this.elements.floatingNav.style.display = 'flex';
        this._setFixedPosition();
        this.elements.floatingNav.style.opacity = '1';
        
        // Set up the initial CSS variable values for the gradient and glow
        gsap.set(this.elements.floatingNav, {
          '--tab-bg-opacity': 1,
          '--tab-glow-opacity': 0.8,
          '--tab-glow-spread': '25px',
          '--tab-glow-color': 'rgba(226, 64, 122, 0.8)'
        });
      }

      // Set initial states for "in" animation
      gsap.set(this.elements.floatingWrapper, { overflow: 'hidden' });

      // Calculate expansion and gradient fade durations
      const expansionDuration = 0.85;  // Total expansion time
      const gradientFadeDuration = expansionDuration * 0.25;  // Gradient fades in just 1/4 of the time
      const glowFadeDuration = gradientFadeDuration * 0.5;  // Glow fades twice as fast as gradient

      // Build the timeline for the entrance animation
      timeline
        // First appear as a glowing gradient circle with a subtle pop
        .to(this.elements.floatingWrapper, {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'back.out(1.7)',
          onStart: () => {
            // Double-check that positioning is correct at animation start
            this._setFixedPosition();
          },
        })
        // Brief pause to show the gradient effect
        .to({}, {duration: 0.15})
        // Start expansion of the wrapper
        .to(this.elements.floatingWrapper, {
          width: this.options.expandedWidth,
          height: 'auto',
          borderRadius: '3rem',
          duration: expansionDuration,
          ease: 'power2.inOut',
        }, "expand")
        // Animate glow CSS variables first (faster fade)
        .to(this.elements.floatingNav, {
          '--tab-glow-opacity': 0,
          '--tab-glow-spread': '0px',
          duration: glowFadeDuration,
          ease: 'power2.out',
        }, "expand")
        // Then animate the gradient opacity (slower fade)
        .to(this.elements.floatingNav, {
          '--tab-bg-opacity': 0,
          duration: gradientFadeDuration,
          ease: 'power2.out',
        }, "expand");
    } else if (direction === 'out') {
      // Build the timeline for exit animation
      timeline
        .to(this.elements.floatingWrapper.children, {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.in',
        })
        .to(this.elements.floatingWrapper, {
          width: '40px',
          height: '40px',
          borderRadius: '10rem',
          duration: 0.6,
          ease: 'power2.inOut',
          onStart: () => {
            // Update position even during exit animation
            this.updatePosition();
          },
        }, "shrink")
        .to(this.elements.floatingWrapper, {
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

  /**
   * Starts a new animation with proper state management
   * @param {String} direction - 'in' or 'out'
   * @param {Number} startProgress - Progress to start from (0-1)
   * @private
   */
  _startNewAnimation(direction, startProgress = 0) {
    this.animState.isAnimating = true;
    this.animState.direction = direction;

    // Create and store the new animation
    this.animState.currentAnimation = this._createAnimationTimeline(
      direction,
      startProgress
    );

    // Play the animation
    this.animState.currentAnimation.play();
  }

  /**
   * Handles transitions between animations with proper state management
   * @param {String} newDirection - 'in' or 'out'
   * @private
   */
  _handleAnimationTransition(newDirection) {
    // If no animation is currently running, just start the new one
    if (!this.animState.isAnimating || this.animState.currentAnimation === null) {
      this._startNewAnimation(newDirection);
      return;
    }

    // If we're already animating in the same direction, do nothing
    if (this.animState.direction === newDirection) {
      return;
    }

    // We need to transition from one animation to the other
    const currentProgress = this.animState.progress;

    // Kill the current animation but remember its progress
    if (this.animState.currentAnimation) {
      this.animState.currentAnimation.kill();
    }

    // If we're switching from out to in (in has priority)
    if (newDirection === 'in' && this.animState.direction === 'out') {
      // For in animations, immediately set to fixed position
      this._setFixedPosition();
      
      // Create a new timeline starting from the inverse of the current progress
      this._startNewAnimation(newDirection, 1 - currentProgress);
    }
    // If switching from in to out
    else if (newDirection === 'out' && this.animState.direction === 'in') {
      // Start the out animation from where the in animation was
      this._startNewAnimation(newDirection, currentProgress);
    }
  }

  /**
   * Animates the floating container into view with smooth transitions
   * @returns {Promise} A promise that resolves when the animation completes
   * @public
   */
  animateEnter() {
    return new Promise((resolve) => {
      // Prioritize the "in" animation
      this._handleAnimationTransition('in');

      // Check if elements are properly displayed and positioned
      if (this.elements.floatingNav.style.display === 'none') {
        this.elements.floatingNav.style.display = 'flex';
        this._setFixedPosition(); // Ensure fixed position immediately
        this.elements.floatingNav.style.opacity = '1';
      }

      // Resolve once the animation is complete or after a timeout
      const checkComplete = () => {
        if (!this.animState.isAnimating || this.animState.direction !== 'in') {
          resolve();
        } else {
          setTimeout(checkComplete, 100);
        }
      };

      checkComplete();
    });
  }

  /**
   * Animates the floating container out of view with smooth transitions
   * @returns {Promise} A promise that resolves when the animation completes
   * @public
   */
  animateExit() {
    return new Promise((resolve) => {
      // Add a guard check to prevent recursive calls
      if (this.animState.isAnimating && this.animState.direction === 'out') {
        resolve();
        return;
      }

      // Only start exit animation if we're not already prioritizing an entrance
      this._handleAnimationTransition('out');

      // Resolve once the animation is complete or after a timeout
      const checkComplete = () => {
        if (!this.animState.isAnimating || this.animState.direction !== 'out') {
          resolve();
        } else {
          setTimeout(checkComplete, 100);
        }
      };

      checkComplete();
    });
  }

  /**
   * Updates the contents of the floating container
   * @param {string} html - New HTML content
   * @public
   */
  updateContent(html) {
    if (this.elements.floatingWrapper) {
      this.elements.floatingWrapper.innerHTML = html;
    }
  }

  /**
   * Destroys the floating container and removes event listeners
   * @public
   */
  destroy() {
    // Remove event listeners
    window.removeEventListener('scroll', this._handleScroll);
    window.removeEventListener('resize', this._handleResize);
    
    // Remove DOM elements
    if (this.elements.floatingNav) {
      this.elements.floatingNav.remove();
    }
    
    if (this.elements.placeholder) {
      this.elements.placeholder.remove();
    }
    
    // Clean up ScrollTrigger
    ScrollTrigger.getAll().forEach(trigger => {
      if (trigger.vars.trigger === this.options.containerSelector) {
        trigger.kill();
      }
    });
  }
}

export default FloatingContainer;
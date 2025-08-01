/**
 * Dropdown Menu Functionality
 *
 * Handles desktop hover dropdowns and mobile click/tap dropdowns
 * with beautiful GSAP animations that integrate seamlessly with the site.
 */

const DropdownMenu = {
  // Cache DOM elements and animations
  elements: {
    desktopDropdowns: [],
    mobileDropdowns: [],
  },

  // Configuration
  config: {
    desktopHoverDelay: 120, // Slightly longer for better UX
    desktopHideDelay: 600, // Much longer hide delay for smooth UX
    animationDuration: 0.4, // Duration for GSAP animations
    mobileAnimationDuration: 0.5, // Duration for mobile animations
  },

  // State management
  state: {
    activeDesktopDropdown: null,
    activeMobileDropdowns: new Set(),
    hoverTimeouts: new Map(),
    animations: new Map(), // Store GSAP timelines
    isAnimating: new Set(), // Track which dropdowns are animating
  },

  isInitialized: false,

  init() {
    // Prevent double initialization
    if (this.isInitialized) {
      return;
    }

    // Check if GSAP is available
    if (typeof gsap === 'undefined') {
      console.warn(
        'GSAP not found - dropdown animations will use CSS fallbacks'
      );
    }

    // Cache DOM elements
    this.cacheElements();

    // Only proceed if we have dropdown elements
    if (
      this.elements.desktopDropdowns.length === 0 &&
      this.elements.mobileDropdowns.length === 0
    ) {
      return;
    }

    // Mark as initialized
    this.isInitialized = true;

    // Use requestIdleCallback for better performance during initialization
    if ('requestIdleCallback' in window) {
      requestIdleCallback(
        () => {
          // Initialize desktop dropdowns
          this.initDesktopDropdowns();
          // Initialize mobile dropdowns
          this.initMobileDropdowns();
        },
        { timeout: 200 }
      );
    } else {
      // Fallback for browsers without requestIdleCallback
      setTimeout(() => {
        // Initialize desktop dropdowns
        this.initDesktopDropdowns();
        // Initialize mobile dropdowns
        this.initMobileDropdowns();
      }, 50);
    }
  },

  cacheElements() {
    // Use more efficient DOM queries with single selectors
    const desktopDropdowns = document.querySelectorAll(
      '.nav-item.has-dropdown'
    );
    const mobileDropdowns = document.querySelectorAll(
      '.mobile-nav-item.has-dropdown'
    );

    // Convert to arrays only if needed
    this.elements.desktopDropdowns = Array.from(desktopDropdowns);
    this.elements.mobileDropdowns = Array.from(mobileDropdowns);
  },

  initDesktopDropdowns() {
    this.elements.desktopDropdowns.forEach((dropdown, index) => {
      const trigger = dropdown.querySelector('.dropdown-trigger');
      const menu = dropdown.querySelector('.dropdown-menu');
      const content = dropdown.querySelector('.dropdown-content');

      if (!trigger || !menu || !content) {
        return;
      }

      // Set initial state
      this.setDesktopDropdownInitialState(menu, content);

      // Create and store GSAP timeline for this dropdown
      if (typeof gsap !== 'undefined') {
        const tl = gsap.timeline({ paused: true });
        this.state.animations.set(dropdown, tl);
      }

      // Bind hover events
      this.bindDesktopDropdownEvents(dropdown, trigger, menu, content);
    });
  },

  initMobileDropdowns() {
    this.elements.mobileDropdowns.forEach((dropdown, index) => {
      const trigger = dropdown.querySelector('.mobile-dropdown-trigger');
      let content = dropdown.querySelector('.mobile-dropdown-content');

      // Fallback: If content is not found, it might be due to live-server DOM corruption
      // Try to find it in the parent or recreate it
      if (!content && trigger) {
        // Check if the content div was lost due to live-server injection
        // Look for it in the entire document as a fallback
        const allDropdownContents = document.querySelectorAll(
          '.mobile-dropdown-content'
        );
        if (allDropdownContents.length > 0) {
          // Find the one that logically belongs to this dropdown
          content = allDropdownContents[index] || allDropdownContents[0];
        }

        // If still not found, create a placeholder div to prevent errors
        if (!content) {
          content = document.createElement('div');
          content.className = 'mobile-dropdown-content';
          content.innerHTML =
            '<a href="/#properties" class="mobile-dropdown-item"><span class="mobile-dropdown-item-text">Map</span></a><a href="/properties" class="mobile-dropdown-item"><span class="mobile-dropdown-item-text">All Properties</span></a>';
          dropdown.appendChild(content);
        }
      }

      if (!trigger || !content) {
        return;
      }

      // Set initial state
      this.setMobileDropdownInitialState(content);

      // Create and store GSAP timeline for this dropdown
      if (typeof gsap !== 'undefined') {
        const tl = gsap.timeline({ paused: true });
        this.state.animations.set(dropdown, tl);
      }

      // Bind click events
      this.bindMobileDropdownEvents(dropdown, trigger, content);
    });
  },

  setDesktopDropdownInitialState(menu, content) {
    if (typeof gsap !== 'undefined') {
      // Use GSAP for initial state with optimized properties
      gsap.set(menu, {
        opacity: 0,
        visibility: 'hidden',
        pointerEvents: 'none',
        scale: 0.8,
        transformOrigin: 'top center',
        force3D: true, // Force GPU acceleration
      });
      gsap.set(content, {
        y: -20,
        scale: 0.9,
        opacity: 0,
        filter: 'blur(8px)',
        transformOrigin: 'top center',
        force3D: true, // Force GPU acceleration
      });
    } else {
      // CSS fallback with batched operations
      requestAnimationFrame(() => {
        menu.style.opacity = '0';
        menu.style.visibility = 'hidden';
        menu.style.pointerEvents = 'none';
        content.style.filter = 'blur(8px)';
        content.style.opacity = '0';
      });
    }
  },

  setMobileDropdownInitialState(content) {
    if (typeof gsap !== 'undefined') {
      // Use GSAP for initial state with optimized properties
      gsap.set(content, {
        height: 0,
        opacity: 0,
        y: -10,
        scale: 0.9,
        overflow: 'hidden',
        transformOrigin: 'top center',
        force3D: true, // Force GPU acceleration
      });
    } else {
      // CSS fallback with batched operations
      requestAnimationFrame(() => {
        content.style.maxHeight = '0';
        content.style.opacity = '0';
      });
    }
  },

  bindDesktopDropdownEvents(dropdown, trigger, menu, content) {
    let isHovering = false;
    let animationInProgress = false;

    // Mouse enter handler
    const mouseEnterHandler = () => {
      isHovering = true;

      // Clear any existing timeout for this dropdown
      this.clearDropdownTimeout(dropdown);

      // If we're currently animating out, reverse the animation
      if (animationInProgress && this.state.isAnimating.has(dropdown)) {
        this.reverseDesktopAnimation(dropdown, menu, content);
        return;
      }

      // Close any other open dropdown immediately
      if (
        this.state.activeDesktopDropdown &&
        this.state.activeDesktopDropdown !== dropdown
      ) {
        this.hideDesktopDropdown(this.state.activeDesktopDropdown);
      }

      // Show this dropdown after a short delay with optimized timeout
      const showTimeout = setTimeout(() => {
        if (
          isHovering &&
          this.state.hoverTimeouts.get(dropdown) === showTimeout
        ) {
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            this.showDesktopDropdown(dropdown, menu, content);
          });
          this.state.hoverTimeouts.delete(dropdown);
        }
      }, this.config.desktopHoverDelay);

      this.state.hoverTimeouts.set(dropdown, showTimeout);
    };

    // Mouse leave handler
    const mouseLeaveHandler = (e) => {
      // If moving to a child of dropdown, do not close
      if (dropdown.contains(e.relatedTarget)) {
        return;
      }

      isHovering = false;
      this.clearDropdownTimeout(dropdown);

      // Hide dropdown after a delay with optimized timeout
      const hideTimeout = setTimeout(() => {
        if (
          !isHovering &&
          this.state.hoverTimeouts.get(dropdown) === hideTimeout
        ) {
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            this.hideDesktopDropdown(dropdown, menu, content);
          });
          this.state.hoverTimeouts.delete(dropdown);
        }
      }, this.config.desktopHideDelay);

      this.state.hoverTimeouts.set(dropdown, hideTimeout);
    };

    // Attach to both trigger and menu for robust hover tracking
    trigger.addEventListener('mouseenter', mouseEnterHandler);
    menu.addEventListener('mouseenter', mouseEnterHandler);
    trigger.addEventListener('mouseleave', mouseLeaveHandler);
    menu.addEventListener('mouseleave', mouseLeaveHandler);

    // Handle clicks on dropdown items (close dropdown)
    const dropdownItems = dropdown.querySelectorAll('.dropdown-item');
    dropdownItems.forEach((item) => {
      item.addEventListener('click', () => {
        this.hideDesktopDropdown(dropdown, menu, content);
      });
    });
  },

  clearDropdownTimeout(dropdown) {
    const existingTimeout = this.state.hoverTimeouts.get(dropdown);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
      this.state.hoverTimeouts.delete(dropdown);
    }
  },

  reverseDesktopAnimation(dropdown, menu, content) {
    const tl = this.state.animations.get(dropdown);
    if (tl && typeof gsap !== 'undefined') {
      tl.reverse();
      this.state.isAnimating.delete(dropdown);
      this.state.activeDesktopDropdown = dropdown;
    }
  },

  bindMobileDropdownEvents(dropdown, trigger, content) {
    let touchHandled = false;

    // Function to handle dropdown toggle
    const handleDropdownToggle = (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Prevent double handling of touch events
      if (e.type === 'click' && touchHandled) {
        touchHandled = false;
        return;
      }

      const isOpen = this.state.activeMobileDropdowns.has(dropdown);

      if (isOpen) {
        this.hideMobileDropdown(dropdown, content);
      } else {
        this.showMobileDropdown(dropdown, content);
      }

      // Update mobile menu height after dropdown state change
      setTimeout(() => {
        this.updateMobileMenuHeight();
      }, 100);
    };

    // Handle touch events first
    trigger.addEventListener(
      'touchstart',
      (e) => {
        touchHandled = false;
      },
      { passive: true }
    );

    trigger.addEventListener('touchend', (e) => {
      touchHandled = true;
      handleDropdownToggle(e);

      // Reset touch flag after a short delay
      setTimeout(() => {
        touchHandled = false;
      }, 300);
    });

    // Handle click events (for non-touch devices or as fallback)
    trigger.addEventListener('click', handleDropdownToggle);

    // Handle clicks on dropdown items (close dropdown and close mobile menu)
    const dropdownItems = dropdown.querySelectorAll('.mobile-dropdown-item');
    dropdownItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        // Always close the dropdown first
        this.hideMobileDropdown(dropdown, content);

        // Force close the mobile menu immediately and prevent reopening
        if (typeof MobileMenu !== 'undefined') {
          MobileMenu.toggleMenu(false);

          // Add a flag to prevent immediate reopening
          MobileMenu.preventReopen = true;
          setTimeout(() => {
            MobileMenu.preventReopen = false;
          }, 1000);
        }

        // Don't prevent default - allow navigation to proceed
      });
    });
  },

  updateMobileMenuHeight() {
    // Force mobile menu height recalculation when dropdowns change
    if (typeof MobileMenu !== 'undefined' && MobileMenu.updateHeight) {
      // Use updateHeight which checks if menu is open before recalculating
      MobileMenu.updateHeight();
    }
  },

  showDesktopDropdown(dropdown, menu, content) {
    // Don't show if already active
    if (this.state.activeDesktopDropdown === dropdown) {
      return;
    }

    // Force cleanup of any stuck state
    this.forceCleanupDropdown(dropdown);

    dropdown.classList.add('dropdown-open');
    this.state.activeDesktopDropdown = dropdown;
    this.state.isAnimating.add(dropdown);

    if (typeof gsap !== 'undefined') {
      const tl = this.state.animations.get(dropdown);
      if (tl) {
        // Kill any existing animation
        tl.kill();

        // Create new timeline with optimized animations
        const newTl = gsap.timeline({
          onComplete: () => {
            this.state.isAnimating.delete(dropdown);
          },
        });

        // Batch DOM operations to reduce reflows
        newTl
          .set(menu, {
            visibility: 'visible',
            pointerEvents: 'all',
            force3D: true, // Force GPU acceleration
          })
          // Animate menu with optimized properties
          .to(
            menu,
            {
              opacity: 1,
              scale: 1,
              duration: this.config.animationDuration * 0.8,
              ease: 'power2.out', // More efficient easing
              force3D: true,
              overwrite: 'auto', // Prevent animation conflicts
            },
            0
          )
          // Animate content with optimized properties
          .to(
            content,
            {
              y: 0,
              scale: 1,
              opacity: 1,
              filter: 'blur(0px)',
              duration: this.config.animationDuration * 1.0,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            },
            0.1
          );

        // Store the new timeline
        this.state.animations.set(dropdown, newTl);
      }
    } else {
      // CSS fallback with batched operations
      requestAnimationFrame(() => {
        menu.style.visibility = 'visible';
        menu.style.pointerEvents = 'all';
        menu.style.opacity = '1';
        content.style.filter = 'blur(0px)';
        content.style.opacity = '1';
        this.state.isAnimating.delete(dropdown);
      });
    }
  },

  hideDesktopDropdown(dropdown, menu, content) {
    if (!menu || !content) {
      // Find elements if not provided
      menu = dropdown.querySelector('.dropdown-menu');
      content = dropdown.querySelector('.dropdown-content');
    }

    // Clear any pending timeout for this dropdown
    this.clearDropdownTimeout(dropdown);

    dropdown.classList.remove('dropdown-open');
    this.state.isAnimating.add(dropdown);

    if (this.state.activeDesktopDropdown === dropdown) {
      this.state.activeDesktopDropdown = null;
    }

    if (typeof gsap !== 'undefined') {
      const tl = this.state.animations.get(dropdown);
      if (tl) {
        // Kill any existing animation
        tl.kill();

        // Create new timeline for hiding with optimized animations
        const newTl = gsap.timeline({
          onComplete: () => {
            this.state.isAnimating.delete(dropdown);
          },
        });

        // Animate content with optimized properties
        newTl
          .to(
            content,
            {
              y: -20,
              scale: 0.9,
              opacity: 0,
              filter: 'blur(8px)',
              duration: this.config.animationDuration * 0.8,
              ease: 'power2.in', // More efficient easing
              force3D: true,
              overwrite: 'auto',
            },
            0
          )
          // Animate menu with optimized properties
          .to(
            menu,
            {
              opacity: 0,
              scale: 0.8,
              duration: this.config.animationDuration * 0.6,
              ease: 'power2.in',
              force3D: true,
              overwrite: 'auto',
            },
            0.1
          )
          .set(menu, {
            visibility: 'hidden',
            pointerEvents: 'none',
            force3D: true,
          });

        // Store the new timeline
        this.state.animations.set(dropdown, newTl);
      }
    } else {
      // CSS fallback with batched operations
      requestAnimationFrame(() => {
        menu.style.opacity = '0';
        menu.style.visibility = 'hidden';
        menu.style.pointerEvents = 'none';
        content.style.filter = 'blur(8px)';
        content.style.opacity = '0';
        this.state.isAnimating.delete(dropdown);
      });
    }
  },

  showMobileDropdown(dropdown, content) {
    // Don't show if already active
    if (this.state.activeMobileDropdowns.has(dropdown)) {
      return;
    }

    // Force cleanup of any stuck state
    this.forceCleanupDropdown(dropdown);

    dropdown.classList.add('dropdown-open');
    this.state.activeMobileDropdowns.add(dropdown);
    this.state.isAnimating.add(dropdown);

    // Update hover state for mobile menu
    if (typeof MobileMenu !== 'undefined' && MobileMenu.updateHoverState) {
      MobileMenu.updateHoverState(dropdown);
    }

    if (typeof gsap !== 'undefined') {
      const tl = this.state.animations.get(dropdown);
      if (tl) {
        // Kill any existing animation
        tl.kill();

        // Measure the natural height of the content
        gsap.set(content, { height: 'auto', opacity: 0, scale: 0.9 });
        const naturalHeight = content.scrollHeight;
        gsap.set(content, { height: 0, opacity: 0, y: -10, scale: 0.9 });

        // Create a timeline for more control with scale animation
        const newTl = gsap.timeline({
          onComplete: () => {
            this.state.isAnimating.delete(dropdown);
            // Set to auto after animation for responsiveness
            gsap.set(content, { height: 'auto' });
            this.updateMobileMenuHeight();
          },
        });

        // Animate height first, then content visibility with scale
        newTl
          .to(content, {
            height: naturalHeight,
            duration: this.config.mobileAnimationDuration * 0.7,
            ease: 'power2.out',
          })
          // Animate opacity, y position, and scale
          .to(
            content,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: this.config.mobileAnimationDuration * 0.5,
              ease: 'back.out(1.7)',
            },
            0.1
          );

        // Store the new timeline
        this.state.animations.set(dropdown, newTl);
      }
    } else {
      // CSS fallback - use a large max-height
      content.style.maxHeight = '1000px';
      content.style.opacity = '1';
      this.state.isAnimating.delete(dropdown);
      // Update height after CSS transition
      setTimeout(() => {
        this.updateMobileMenuHeight();
      }, 400);
    }
  },

  hideMobileDropdown(dropdown, content) {
    dropdown.classList.remove('dropdown-open');
    this.state.activeMobileDropdowns.delete(dropdown);
    this.state.isAnimating.add(dropdown);

    // Update hover state for mobile menu
    if (typeof MobileMenu !== 'undefined' && MobileMenu.updateHoverState) {
      MobileMenu.updateHoverState(dropdown);
    }

    if (typeof gsap !== 'undefined') {
      const tl = this.state.animations.get(dropdown);
      if (tl) {
        // Kill any existing animation
        tl.kill();

        // Create a timeline for more control with scale animation
        const newTl = gsap.timeline({
          onComplete: () => {
            this.state.isAnimating.delete(dropdown);
            this.updateMobileMenuHeight();
          },
        });

        // Animate content out first (faster) with scale down
        newTl
          .to(content, {
            opacity: 0,
            y: -5,
            scale: 0.9,
            duration: this.config.mobileAnimationDuration * 0.3,
            ease: 'power2.in',
          })
          // Then animate height
          .to(
            content,
            {
              height: 0,
              duration: this.config.mobileAnimationDuration * 0.6,
              ease: 'power2.in',
            },
            0.1
          );

        // Store the new timeline
        this.state.animations.set(dropdown, newTl);
      }
    } else {
      // CSS fallback
      content.style.maxHeight = '0';
      content.style.opacity = '0';
      this.state.isAnimating.delete(dropdown);
      // Update height after CSS transition
      setTimeout(() => this.updateMobileMenuHeight(), 320);
    }
  },

  // Force cleanup method to prevent stuck states
  forceCleanupDropdown(dropdown) {
    // Kill any existing animation
    const tl = this.state.animations.get(dropdown);
    if (tl && typeof gsap !== 'undefined') {
      tl.kill();
    }

    // Remove from animating set
    this.state.isAnimating.delete(dropdown);

    // Clear any timeouts
    this.clearDropdownTimeout(dropdown);

    // Reset state
    if (this.state.activeDesktopDropdown === dropdown) {
      this.state.activeDesktopDropdown = null;
    }
    this.state.activeMobileDropdowns.delete(dropdown);
  },

  // Close all open dropdowns
  closeAllDropdowns() {
    // Clear all pending timeouts first
    this.state.hoverTimeouts.forEach((timeout, dropdown) => {
      clearTimeout(timeout);
    });
    this.state.hoverTimeouts.clear();

    // Force cleanup all dropdowns
    this.elements.desktopDropdowns.forEach((dropdown) => {
      this.forceCleanupDropdown(dropdown);
    });

    this.elements.mobileDropdowns.forEach((dropdown) => {
      this.forceCleanupDropdown(dropdown);
    });

    // Close desktop dropdown
    if (this.state.activeDesktopDropdown) {
      this.hideDesktopDropdown(this.state.activeDesktopDropdown);
    }

    // Close mobile dropdowns
    this.state.activeMobileDropdowns.forEach((dropdown) => {
      const content = dropdown.querySelector('.mobile-dropdown-content');
      if (content) {
        this.hideMobileDropdown(dropdown, content);
      }
    });
  },

  // Refresh dropdown elements (useful after dynamic content changes)
  refresh() {
    this.isInitialized = false;
    this.state.animations.clear();
    this.state.isAnimating.clear();
    this.state.hoverTimeouts.clear();
    this.state.activeDesktopDropdown = null;
    this.state.activeMobileDropdowns.clear();
    this.init();
  },
};

// Track initialization to prevent double-initialization
let dropdownMenuInitialized = false;

// Safe initialization function
function initializeDropdownMenu() {
  if (dropdownMenuInitialized) {
    return;
  }

  const hasDropdowns = document.querySelector('.has-dropdown');

  if (hasDropdowns) {
    // Use requestIdleCallback for better performance
    if ('requestIdleCallback' in window) {
      requestIdleCallback(
        () => {
          DropdownMenu.init();
          dropdownMenuInitialized = true;
        },
        { timeout: 100 }
      );
    } else {
      // Fallback for browsers without requestIdleCallback
      setTimeout(() => {
        DropdownMenu.init();
        dropdownMenuInitialized = true;
      }, 50);
    }
  }
}

// Initialize when header is loaded (for pages using dynamic header loading)
document.addEventListener('headerLoaded', () => {
  // Use requestIdleCallback for better performance
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => initializeDropdownMenu(), { timeout: 100 });
  } else {
    // Fallback with shorter delay
    setTimeout(() => initializeDropdownMenu(), 50);
  }
});

// Fallback: Initialize when DOM is ready (for pages with static header)
document.addEventListener('DOMContentLoaded', () => {
  // Only try to initialize if we haven't already initialized via headerLoaded
  if ('requestIdleCallback' in window) {
    requestIdleCallback(
      () => {
        if (!dropdownMenuInitialized) {
          initializeDropdownMenu();
        }
      },
      { timeout: 200 }
    );
  } else {
    // Fallback with shorter delay
    setTimeout(() => {
      if (!dropdownMenuInitialized) {
        initializeDropdownMenu();
      }
    }, 100); // Reduced delay
  }
});

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
  if (!dropdownMenuInitialized) return;

  const isDropdownClick = e.target.closest('.has-dropdown');
  if (!isDropdownClick) {
    DropdownMenu.closeAllDropdowns();
  }
});

// Close dropdowns on escape key
document.addEventListener('keydown', (e) => {
  if (!dropdownMenuInitialized) return;

  if (e.key === 'Escape') {
    DropdownMenu.closeAllDropdowns();
  }
});

// Close mobile menu when hash changes (for same-page navigation)
window.addEventListener('hashchange', () => {
  if (
    typeof MobileMenu !== 'undefined' &&
    MobileMenu.state &&
    MobileMenu.state.isOpen
  ) {
    MobileMenu.toggleMenu(false);
  }
  // Also close any open dropdowns
  if (dropdownMenuInitialized) {
    DropdownMenu.closeAllDropdowns();
  }
});

// Export for global access
window.DropdownMenu = DropdownMenu;

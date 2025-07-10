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
    desktopHoverDelay: 80, // Slightly faster show
    desktopHideDelay: 400, // Longer hide delay for smoother UX
    animationDuration: 0.3, // Duration for GSAP animations
    mobileAnimationDuration: 0.4, // Duration for mobile animations
  },

  // State management
  state: {
    activeDesktopDropdown: null,
    activeMobileDropdowns: new Set(),
    hoverTimeouts: new Map(),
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

    // Initialize desktop dropdowns
    this.initDesktopDropdowns();

    // Initialize mobile dropdowns
    this.initMobileDropdowns();
  },

  cacheElements() {
    // Desktop dropdowns (visible on larger screens)
    this.elements.desktopDropdowns = Array.from(
      document.querySelectorAll('.nav-item.has-dropdown')
    );

    // Mobile dropdowns (visible on smaller screens)
    this.elements.mobileDropdowns = Array.from(
      document.querySelectorAll('.mobile-nav-item.has-dropdown')
    );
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

      // Bind click events
      this.bindMobileDropdownEvents(dropdown, trigger, content);
    });
  },

  setDesktopDropdownInitialState(menu, content) {
    if (typeof gsap !== 'undefined') {
      // Use GSAP for initial state
      gsap.set(menu, {
        opacity: 0,
        visibility: 'hidden',
        pointerEvents: 'none',
      });
      gsap.set(content, {
        y: -20,
        scale: 0.85,
        opacity: 0,
        filter: 'blur(8px)', // Use regular filter for content blur
        transformOrigin: 'top center',
      });
    } else {
      // CSS fallback
      menu.style.opacity = '0';
      menu.style.visibility = 'hidden';
      menu.style.pointerEvents = 'none';
      content.style.filter = 'blur(8px)';
      content.style.opacity = '0';
    }
  },

  setMobileDropdownInitialState(content) {
    if (typeof gsap !== 'undefined') {
      // Use GSAP for initial state
      gsap.set(content, {
        height: 0,
        opacity: 0,
        y: -10,
        overflow: 'hidden',
      });
    } else {
      // CSS fallback
      content.style.maxHeight = '0';
      content.style.opacity = '0';
    }
  },

  bindDesktopDropdownEvents(dropdown, trigger, menu, content) {
    // Mouse enter on trigger or menu
    const mouseEnterHandler = () => {
      // Clear any existing timeout for this dropdown
      const existingTimeout = this.state.hoverTimeouts.get(dropdown);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
        this.state.hoverTimeouts.delete(dropdown);
      }

      // Close any other open dropdown immediately to prevent conflicts
      if (
        this.state.activeDesktopDropdown &&
        this.state.activeDesktopDropdown !== dropdown
      ) {
        // Clear timeout for the other dropdown too
        const otherTimeout = this.state.hoverTimeouts.get(
          this.state.activeDesktopDropdown
        );
        if (otherTimeout) {
          clearTimeout(otherTimeout);
          this.state.hoverTimeouts.delete(this.state.activeDesktopDropdown);
        }
        this.hideDesktopDropdown(this.state.activeDesktopDropdown);
      }

      // Show this dropdown after a short delay
      const showTimeout = setTimeout(() => {
        if (this.state.hoverTimeouts.get(dropdown) === showTimeout) {
          this.showDesktopDropdown(dropdown, menu, content);
          this.state.hoverTimeouts.delete(dropdown);
        }
      }, this.config.desktopHoverDelay);

      this.state.hoverTimeouts.set(dropdown, showTimeout);
    };

    // Mouse leave on trigger or menu
    const mouseLeaveHandler = (e) => {
      // If moving to a child of dropdown, do not close
      if (dropdown.contains(e.relatedTarget)) {
        return;
      }
      // Clear any existing timeout for this dropdown
      const existingTimeout = this.state.hoverTimeouts.get(dropdown);
      if (existingTimeout) {
        clearTimeout(existingTimeout);
        this.state.hoverTimeouts.delete(dropdown);
      }
      // Hide dropdown after a delay
      const hideTimeout = setTimeout(() => {
        if (this.state.hoverTimeouts.get(dropdown) === hideTimeout) {
          this.hideDesktopDropdown(dropdown, menu, content);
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
      }, 100); // Shorter delay, then let the mobile menu handle its own timing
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
          }, 1000); // Prevent reopening for 1 second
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
    dropdown.classList.add('dropdown-open');
    this.state.activeDesktopDropdown = dropdown;

    if (typeof gsap !== 'undefined') {
      // GSAP animation with elegant entrance and smooth blur removal
      const tl = gsap.timeline();

      // First, make the menu visible
      tl.set(menu, {
        visibility: 'visible',
        pointerEvents: 'all',
      })
        // Animate menu opacity
        .to(
          menu,
          {
            opacity: 1,
            duration: this.config.animationDuration * 0.6,
            ease: 'power2.out',
          },
          0
        )
        // Animate content with smooth blur removal and elegant motion
        .to(
          content,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            filter: 'blur(0px)', // Smooth blur removal on content
            duration: this.config.animationDuration * 1.2, // Slightly longer for smooth blur
            ease: 'power3.out', // Smoother easing for the blur effect
          },
          0.1
        ); // Slight delay for layered effect
    } else {
      // CSS fallback
      menu.style.visibility = 'visible';
      menu.style.pointerEvents = 'all';
      menu.style.opacity = '1';
      content.style.filter = 'blur(0px)';
      content.style.opacity = '1';
    }
  },

  hideDesktopDropdown(dropdown, menu, content) {
    if (!menu || !content) {
      // Find elements if not provided
      menu = dropdown.querySelector('.dropdown-menu');
      content = dropdown.querySelector('.dropdown-content');
    }

    // Clear any pending timeout for this dropdown
    const existingTimeout = this.state.hoverTimeouts.get(dropdown);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
      this.state.hoverTimeouts.delete(dropdown);
    }

    dropdown.classList.remove('dropdown-open');

    if (this.state.activeDesktopDropdown === dropdown) {
      this.state.activeDesktopDropdown = null;
    }

    if (typeof gsap !== 'undefined') {
      // GSAP animation with elegant exit and smooth blur application
      const tl = gsap.timeline();

      // Animate content with smooth blur application and elegant motion
      tl.to(
        content,
        {
          y: -20,
          scale: 0.85,
          opacity: 0,
          filter: 'blur(8px)', // Apply blur as it fades out
          duration: this.config.animationDuration * 1.1, // Slightly longer for smooth blur
          ease: 'power3.in', // Smooth easing for blur effect
        },
        0
      )
        // Animate menu opacity
        .to(
          menu,
          {
            opacity: 0,
            duration: this.config.animationDuration * 0.8,
            ease: 'power2.in',
          },
          0.1
        ) // Start menu fade slightly after content starts moving
        .set(menu, {
          visibility: 'hidden',
          pointerEvents: 'none',
        });
    } else {
      // CSS fallback
      menu.style.opacity = '0';
      menu.style.visibility = 'hidden';
      menu.style.pointerEvents = 'none';
      content.style.filter = 'blur(8px)';
      content.style.opacity = '0';
    }
  },

  showMobileDropdown(dropdown, content) {
    dropdown.classList.add('dropdown-open');
    this.state.activeMobileDropdowns.add(dropdown);

    // Update hover state for mobile menu
    if (typeof MobileMenu !== 'undefined' && MobileMenu.updateHoverState) {
      MobileMenu.updateHoverState(dropdown);
    }

    if (typeof gsap !== 'undefined') {
      // Measure the natural height of the content
      gsap.set(content, { height: 'auto', opacity: 0 });
      const naturalHeight = content.scrollHeight;
      gsap.set(content, { height: 0, opacity: 0, y: -10 });

      // Create a timeline for more control
      const tl = gsap.timeline();

      // Animate height first, then content visibility
      tl.to(content, {
        height: naturalHeight,
        duration: this.config.mobileAnimationDuration * 0.7,
        ease: 'power2.out',
      })
        // Animate opacity and y position faster and with a slight delay
        .to(
          content,
          {
            opacity: 1,
            y: 0,
            duration: this.config.mobileAnimationDuration * 0.4, // Much faster opacity
            ease: 'power2.out',
          },
          0.1
        ) // Start opacity animation shortly after height starts
        .call(() => {
          // Set to auto after animation for responsiveness
          gsap.set(content, { height: 'auto' });
          this.updateMobileMenuHeight();
        });
    } else {
      // CSS fallback - use a large max-height
      content.style.maxHeight = '1000px'; // Large enough for many items
      content.style.opacity = '1';
      // Update height after CSS transition
      setTimeout(() => {
        this.updateMobileMenuHeight();
      }, 400);
    }
  },

  hideMobileDropdown(dropdown, content) {
    dropdown.classList.remove('dropdown-open');
    this.state.activeMobileDropdowns.delete(dropdown);

    // Update hover state for mobile menu
    if (typeof MobileMenu !== 'undefined' && MobileMenu.updateHoverState) {
      MobileMenu.updateHoverState(dropdown);
    }

    if (typeof gsap !== 'undefined') {
      // Create a timeline for more control
      const tl = gsap.timeline();

      // Animate content out first (faster)
      tl.to(content, {
        opacity: 0,
        y: -5,
        duration: this.config.mobileAnimationDuration * 0.3, // Fast content fade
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
        ) // Start height animation shortly after opacity starts
        .call(() => {
          this.updateMobileMenuHeight();
        });
    } else {
      // CSS fallback
      content.style.maxHeight = '0';
      content.style.opacity = '0';
      // Update height after CSS transition
      setTimeout(() => this.updateMobileMenuHeight(), 320);
    }
  },

  // Close all open dropdowns
  closeAllDropdowns() {
    // Clear all pending timeouts first
    this.state.hoverTimeouts.forEach((timeout, dropdown) => {
      clearTimeout(timeout);
    });
    this.state.hoverTimeouts.clear();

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
    DropdownMenu.init();
    dropdownMenuInitialized = true;
  }
}

// Initialize when header is loaded (for pages using dynamic header loading)
document.addEventListener('headerLoaded', () => {
  // Small delay to ensure DOM elements are fully ready
  setTimeout(() => initializeDropdownMenu(), 100);
});

// Fallback: Initialize when DOM is ready (for pages with static header)
document.addEventListener('DOMContentLoaded', () => {
  // Only try to initialize if we haven't already initialized via headerLoaded
  setTimeout(() => {
    if (!dropdownMenuInitialized) {
      initializeDropdownMenu();
    }
  }, 400); // Longer delay to ensure headerLoaded has had a chance to fire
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

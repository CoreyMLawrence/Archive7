/**
 * Mobile Menu Functionality
 *
 * Controls the mobile menu's behavior, including opening/closing animations
 * and handling click events both inside and outside the menu.
 */
const MobileMenu = {
  // Cache DOM elements
  elements: {
    menu: null,
    indicatorDown: null,
    menuHidden: null,
  },

  // Configuration
  config: {
    closedHeight: 'calc(40px + 1rem)', // Base closed height
    openHeight: '420px', // Fallback fixed height if dynamic calculation fails
    closedZIndex: 996,
    openZIndex: 9999,
    closedBGC: 'var(--pure-black)',
    openBGC: 'rgba(0, 0, 0, 0.95)',
    animationDelay: 400,
    transitionDuration: 500,
  },

  state: {
    isOpen: false,
  },

  isInitialized: false,

  init() {
    // Prevent double initialization
    if (this.isInitialized) {
      console.log('Mobile menu already initialized');
      return;
    }

    // Initialize DOM elements
    this.elements = {
      menu: document.querySelector('#mobile-menu'),
      indicatorDown: document.querySelector('#menu-indicator-down'),
      menuHidden: document.querySelector('#menu-hidden'),
    };

    // Check if required elements exist
    if (!this.elements.menu) {
      console.warn('Mobile menu: #mobile-menu element not found');
      return;
    }

    if (!this.elements.menuHidden) {
      console.warn('Mobile menu: #menu-hidden element not found');
      return;
    }

    if (!this.elements.indicatorDown) {
      console.warn('Mobile menu: #menu-indicator-down element not found');
      return;
    }

    // Mark as initialized
    this.isInitialized = true;

    // Set initial state
    this.elements.menu.style.height = this.config.closedHeight;
    this.elements.menu.style.zIndex = this.config.closedZIndex;
    this.elements.menu.style.backgroundColor = this.config.closedBGC;

    // Setup GSAP animation timeline
    this.timeline = gsap.timeline({ paused: true });
    this.timeline.to(this.elements.indicatorDown, {
      duration: 0.4,
      rotation: -180,
      transformOrigin: '50% 50%',
      ease: 'power2.inOut',
    });

    // Make list items clickable
    this.setupListItemClickHandlers();

    // Bind event listeners
    this.bindEvents();
  },

  setupListItemClickHandlers() {
    // Debug: Check what menu items are found
    const allMenuItems = document.querySelectorAll('#menu-hidden li');
    const menuLinks = document.querySelectorAll(
      '#menu-hidden a:not(.mobile-dropdown-trigger)'
    );

    console.log('Mobile menu setup - found menu items:', allMenuItems.length);
    console.log('Mobile menu setup - found menu links:', menuLinks.length);

    // Check if CONTACT US button exists
    const contactButton = document.querySelector(
      '#menu-hidden a[href*="contact"]'
    );
    console.log('CONTACT US button found:', contactButton);

    // If CONTACT US button is missing due to DOM corruption, add it
    if (!contactButton && this.elements.menuHidden) {
      console.log('CONTACT US button missing, adding fallback...');
      const menuList = this.elements.menuHidden.querySelector('ul');
      if (menuList) {
        const contactLi = document.createElement('li');
        contactLi.className = 'mobile-nav-item';
        contactLi.innerHTML =
          '<a class="full-width" href="/#contact">CONTACT US</a>';
        menuList.appendChild(contactLi);
        console.log('Added fallback CONTACT US button');
      }
    }

    // Make entire li clickable for non-dropdown items
    const nonDropdownItems = document.querySelectorAll(
      '#menu-hidden li:not(.has-dropdown)'
    );
    nonDropdownItems.forEach((li) => {
      const link = li.querySelector('a');
      if (link) {
        li.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          // Trigger the link navigation
          window.location.href = link.href;
          // Close the mobile menu
          this.toggleMenu(false);
        });
      }
    });

    // Make entire li clickable for dropdown items
    const dropdownItems = document.querySelectorAll(
      '#menu-hidden li.has-dropdown'
    );
    dropdownItems.forEach((li) => {
      const dropdownTrigger = li.querySelector('.mobile-dropdown-trigger');
      if (dropdownTrigger) {
        li.addEventListener('click', (e) => {
          // Only trigger if clicking on the li itself, not on dropdown content
          if (
            e.target === li ||
            e.target === dropdownTrigger ||
            dropdownTrigger.contains(e.target)
          ) {
            e.preventDefault();
            e.stopPropagation();
            // Trigger the dropdown by clicking the trigger element
            dropdownTrigger.click();
          }
        });
      }
    });

    // Close the menu when regular links are clicked (but not dropdown triggers)
    const menuItems = document.querySelectorAll(
      '#menu-hidden a:not(.mobile-dropdown-trigger)'
    );
    menuItems.forEach((item) => {
      // Skip if this is part of a dropdown (handled by dropdown-menu.js)
      if (item.closest('.mobile-nav-item.has-dropdown')) {
        return;
      }

      item.addEventListener('click', (e) => {
        // Close the menu when any regular link is clicked
        this.toggleMenu(false);
      });
    });
  },

  bindEvents() {
    // Validate that all required elements exist before binding events
    if (!this.elements.menu || !this.elements.menuHidden) {
      console.warn(
        'Mobile menu: Cannot bind events - required elements not found'
      );
      return;
    }

    // Bind methods to this context
    this.toggleMenu = this.toggleMenu.bind(this);
    this.handleClickOutside = this.handleClickOutside.bind(this);
    this.handleScroll = this.handleScroll.bind(this);

    // Add click handler for the entire visible menu area to toggle menu
    this.elements.menu.addEventListener('click', (e) => {
      console.log('Mobile menu clicked', e.target);

      // Prevent toggling when clicking contact button
      if (
        e.target.classList.contains('cta-mobile') ||
        e.target.closest('.email-button-container')
      ) {
        e.stopPropagation();
        return;
      }

      // Prevent toggling when clicking dropdown triggers or dropdown content
      if (
        e.target.closest('.mobile-dropdown-trigger') ||
        e.target.closest('.mobile-dropdown-content') ||
        e.target.classList.contains('mobile-dropdown-trigger')
      ) {
        console.log('Dropdown area clicked, not toggling menu');
        return;
      }

      // For any other clicks on the menu, toggle it
      console.log('Toggling menu');
      this.toggleMenu();
    });

    // Handle clicks outside menu
    document.addEventListener('click', this.handleClickOutside);

    // Handle scroll to close menu
    window.addEventListener('scroll', this.handleScroll);

    // Add menu item click handlers to close menu when link clicked
    const menuItems = this.elements.menuHidden.querySelectorAll(
      'a:not(.mobile-dropdown-trigger)'
    );
    menuItems.forEach((item) => {
      // Skip if this is part of a dropdown (handled by dropdown-menu.js)
      if (item.closest('.mobile-nav-item.has-dropdown')) {
        return;
      }

      item.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent double-toggle
        this.toggleMenu(false);
      });
    });
  },

  toggleMenu(forceState) {
    const newState = forceState !== undefined ? forceState : !this.state.isOpen;
    this.state.isOpen = newState;

    if (newState) {
      // OPENING: Show menu with fixed height first to ensure it appears
      this.elements.menu.style.height = this.config.openHeight;
      this.elements.menu.style.zIndex = this.config.openZIndex;
      this.elements.menu.style.backgroundColor = this.config.openBGC;

      // Display menu content immediately
      this.elements.menuHidden.style.display = 'block';

      // Attempt dynamic height calculation after DOM update
      setTimeout(() => {
        this.calculateAndSetHeight();
      }, 10);

      this.timeline.play();
    } else {
      // CLOSING: Standard close behavior
      this.elements.menu.style.height = this.config.closedHeight;
      this.elements.menu.style.backgroundColor = this.config.closedBGC;

      // Fade out menu content
      this.elements.menuHidden.style.opacity = '0';

      // Hide menu content and adjust z-index after transition
      setTimeout(() => {
        this.elements.menuHidden.style.display = 'none';
        this.elements.menu.style.zIndex = this.config.closedZIndex;
      }, this.config.transitionDuration);

      this.timeline.reverse();
    }
  },

  calculateAndSetHeight() {
    try {
      // Temporarily set height to auto to get accurate measurements
      this.elements.menuHidden.style.height = 'auto';
      this.elements.menuHidden.style.maxHeight = 'none';
      this.elements.menuHidden.style.overflowY = 'visible';

      // Force a reflow to ensure all content is rendered and measured
      this.elements.menuHidden.offsetHeight; // Force reflow

      // Wait a moment for any animations to settle, then measure again
      setTimeout(() => {
        // Get accurate content measurements after any dropdown animations
        const contentHeight = this.elements.menuHidden.scrollHeight;
        const viewportHeight = window.innerHeight;
        const baseHeight = 60; // Base menu bar height
        const padding = 40; // Extra padding for better spacing
        const maxAllowedHeight = viewportHeight * 0.95; // Max 95% of viewport for safety

        console.log(
          `Content height: ${contentHeight}px, Viewport: ${viewportHeight}px`
        );

        // Calculate dynamic height with generous space for all content
        if (contentHeight > 0) {
          const totalHeight = baseHeight + contentHeight + padding;

          // Always prioritize showing all content over arbitrary size limits
          if (totalHeight <= maxAllowedHeight) {
            // Content fits comfortably, use natural height
            this.elements.menu.style.height = `${totalHeight}px`;
            this.elements.menuHidden.style.maxHeight = 'none';
            this.elements.menuHidden.style.overflowY = 'visible';
            console.log(
              `Mobile menu height set to: ${totalHeight}px (content fits)`
            );
          } else {
            // Content is larger than viewport, enable scrolling
            this.elements.menu.style.height = `${maxAllowedHeight}px`;
            this.elements.menuHidden.style.maxHeight = `${maxAllowedHeight - baseHeight - 20}px`;
            this.elements.menuHidden.style.overflowY = 'auto';
            console.log(
              `Mobile menu height set to: ${maxAllowedHeight}px with scrolling (content: ${contentHeight}px)`
            );
          }
        } else {
          // Fallback if content height can't be measured
          const fallbackHeight = Math.min(500, viewportHeight * 0.8);
          this.elements.menu.style.height = `${fallbackHeight}px`;
          console.log(`Using fallback height: ${fallbackHeight}px`);
        }

        // Ensure content is visible
        this.elements.menuHidden.style.opacity = '1';
      }, 50); // Small delay to allow for dropdown animations
    } catch (e) {
      // Robust fallback if calculation fails
      console.warn('Dynamic height calculation failed:', e);
      const fallbackHeight = Math.min(500, window.innerHeight * 0.8);
      this.elements.menu.style.height = `${fallbackHeight}px`;
      this.elements.menuHidden.style.opacity = '1';
      this.elements.menuHidden.style.maxHeight = 'none';
      this.elements.menuHidden.style.overflowY = 'visible';
    }
  },

  handleClickOutside(event) {
    if (
      this.state.isOpen &&
      !this.elements.menu.contains(event.target) &&
      !event.target.closest('#menu-hidden')
    ) {
      this.toggleMenu(false);
    }
  },

  handleScroll() {
    if (this.state.isOpen) {
      this.toggleMenu(false);
    }
  },

  // Method called by dropdown menu when dropdowns open/close
  updateHeight() {
    console.log('MobileMenu.updateHeight called, isOpen:', this.state.isOpen);
    if (this.state.isOpen) {
      setTimeout(() => {
        console.log('Recalculating mobile menu height');
        this.calculateAndSetHeight();
      }, 100); // Increased delay to ensure dropdown animation is complete
    } else {
      console.log('Mobile menu not open, height update skipped');
    }
  },
};

// Track initialization to prevent double-initialization
let mobileMenuInitialized = false;

// Safe initialization function
function initializeMobileMenu() {
  if (mobileMenuInitialized) {
    console.log('Mobile menu already initialized, skipping...');
    return;
  }

  const mobileMenu = document.getElementById('mobile-menu');
  const menuHidden = document.getElementById('menu-hidden');

  if (mobileMenu && menuHidden) {
    console.log('Initializing mobile menu...');
    MobileMenu.init();
    mobileMenuInitialized = true;
  } else {
    console.log('Mobile menu elements not ready yet...');
  }
}

// Initialize when header is loaded (for pages using dynamic header loading)
document.addEventListener('headerLoaded', () => {
  console.log('Header loaded event received');
  // Small delay to ensure DOM elements are fully ready
  setTimeout(() => initializeMobileMenu(), 100);
});

// Fallback: Initialize when DOM is ready (for pages with static header)
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, checking for mobile menu elements...');
  // Only try to initialize if we haven't already initialized via headerLoaded
  setTimeout(() => {
    if (!mobileMenuInitialized) {
      console.log('Trying fallback initialization...');
      initializeMobileMenu();
    }
  }, 300); // Longer delay to ensure headerLoaded has had a chance to fire
});

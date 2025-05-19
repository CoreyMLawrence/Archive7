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
    initialized: false,
  },

  // Initialize before page load to prevent flash of unstyled content
  preInit() {
    if (document.readyState === 'loading') {
      // Initialize menu structure immediately to prevent layout shift
      const mobileMenu = document.getElementById('mobile-menu');
      if (mobileMenu && window.innerWidth <= 1050) {
        mobileMenu.style.height = '60px';
        mobileMenu.style.backgroundColor = '#000';
        mobileMenu.style.visibility = 'visible';
      }
    }
  },

  init() {
    // Initialize DOM elements
    this.elements = {
      menu: document.querySelector('#mobile-menu'),
      indicatorDown: document.querySelector('#menu-indicator-down'),
      menuHidden: document.querySelector('#menu-hidden'),
    };

    if (!this.elements.menu) return;

    // Mark as initialized to prevent duplicate initialization
    if (this.state.initialized) return;
    this.state.initialized = true;

    // Set initial state
    this.elements.menu.style.height = this.config.closedHeight;
    this.elements.menu.style.zIndex = this.config.closedZIndex;
    this.elements.menu.style.backgroundColor = this.config.closedBGC;
    this.elements.menu.style.visibility = 'visible'; // Make sure menu is visible after CSS loads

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
    // Get all list items in the hidden menu
    const menuItems = document.querySelectorAll('#menu-hidden li');

    // Add click handler to each list item
    menuItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        // Only handle clicks on the li itself, not its children
        if (e.target === item) {
          // Find the anchor within this list item
          const anchor = item.querySelector('a');
          if (anchor) {
            e.preventDefault();

            // Close the menu
            this.toggleMenu(false);

            // Navigate to the anchor's href after a slight delay
            // to allow the menu animation to start
            setTimeout(() => {
              window.location.href = anchor.getAttribute('href');
            }, 50);
          }
        }
      });
    });
  },

  bindEvents() {
    // Bind methods to this context
    this.toggleMenu = this.toggleMenu.bind(this);
    this.handleClickOutside = this.handleClickOutside.bind(this);
    this.handleScroll = this.handleScroll.bind(this);

    // Add click handler for the entire visible menu area to toggle menu
    this.elements.menu.addEventListener('click', (e) => {
      // Prevent toggling when clicking contact button
      if (
        e.target.classList.contains('cta-mobile') ||
        e.target.closest('.email-button-container')
      ) {
        e.stopPropagation();
        return;
      }

      // For any other clicks on the menu, toggle it
      this.toggleMenu();
    });

    // Handle clicks outside menu
    document.addEventListener('click', this.handleClickOutside);

    // Handle scroll to close menu
    window.addEventListener('scroll', this.handleScroll);

    // Add menu item click handlers to close menu when link clicked
    const menuItems = this.elements.menuHidden.querySelectorAll('a');
    menuItems.forEach((item) => {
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
        try {
          // Get content and viewport measurements
          const contentHeight = this.elements.menuHidden.scrollHeight;
          const viewportHeight = window.innerHeight;

          // Set height based on content, with constraints
          if (contentHeight > 0) {
            const dynamicHeight = Math.min(
              Math.max(contentHeight + 60, 350), // At least 350px or content + padding
              550, // Maximum 550px
              viewportHeight * 0.8 // Max 80% of viewport
            );
            this.elements.menu.style.height = `${dynamicHeight}px`;
          }

          // Fade in the content
          this.elements.menuHidden.style.opacity = '1';
        } catch (e) {
          // Fallback if calculation fails
          console.warn('Dynamic height calculation failed:', e);
          this.elements.menuHidden.style.opacity = '1';
        }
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
};

// Initialize before page load to prevent flash of unstyled content
MobileMenu.preInit();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => MobileMenu.init());

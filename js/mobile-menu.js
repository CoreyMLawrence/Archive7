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
    // Close the menu when regular links are clicked (but not dropdown triggers)
    const menuItems = document.querySelectorAll('#menu-hidden a:not(.mobile-dropdown-trigger)');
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
      console.warn('Mobile menu: Cannot bind events - required elements not found');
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
    const menuItems = this.elements.menuHidden.querySelectorAll('a:not(.mobile-dropdown-trigger)');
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
      // Force a reflow to get accurate measurements
      this.elements.menuHidden.style.height = 'auto';
      this.elements.menuHidden.offsetHeight; // Force reflow
      
      // Get content and viewport measurements
      const contentHeight = this.elements.menuHidden.scrollHeight;
      const viewportHeight = window.innerHeight;
      const baseHeight = 60; // Base menu bar height
      const maxAllowedHeight = viewportHeight * 0.9; // Max 90% of viewport

      console.log(`Content height: ${contentHeight}px, Viewport: ${viewportHeight}px`);

      // Calculate dynamic height with no arbitrary limits on dropdown content
      if (contentHeight > 0) {
        const totalHeight = baseHeight + contentHeight + 40; // Base + content + padding
        const finalHeight = Math.min(totalHeight, maxAllowedHeight);
        
        this.elements.menu.style.height = `${finalHeight}px`;
        console.log(`Mobile menu height set to: ${finalHeight}px (total calculated: ${totalHeight}px)`);
        
        // If content exceeds viewport, allow scrolling within the menu content area
        if (totalHeight > maxAllowedHeight) {
          this.elements.menuHidden.style.maxHeight = `${maxAllowedHeight - baseHeight - 40}px`;
          this.elements.menuHidden.style.overflowY = 'auto';
          console.log('Content too tall for viewport, enabling internal scrolling');
        } else {
          this.elements.menuHidden.style.maxHeight = 'none';
          this.elements.menuHidden.style.overflowY = 'visible';
        }
      } else {
        // Fallback if content height can't be measured
        this.elements.menu.style.height = '400px';
        console.log('Using fallback height: 400px');
      }

      // Fade in the content
      this.elements.menuHidden.style.opacity = '1';
    } catch (e) {
      // Fallback if calculation fails
      console.warn('Dynamic height calculation failed:', e);
      this.elements.menu.style.height = '400px';
      this.elements.menuHidden.style.opacity = '1';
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

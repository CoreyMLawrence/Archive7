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
    desktopHoverDelay: 100, // Delay before showing dropdown on hover
    desktopHideDelay: 200,  // Delay before hiding dropdown when not hovering
    animationDuration: 0.3,  // Duration for GSAP animations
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
      console.log('Dropdown menu already initialized');
      return;
    }

    // Check if GSAP is available
    if (typeof gsap === 'undefined') {
      console.warn('GSAP not found - dropdown animations will use CSS fallbacks');
    }

    // Cache DOM elements
    this.cacheElements();
    
    // Only proceed if we have dropdown elements
    if (this.elements.desktopDropdowns.length === 0 && this.elements.mobileDropdowns.length === 0) {
      console.log('No dropdown elements found');
      return;
    }

    // Mark as initialized
    this.isInitialized = true;

    // Initialize desktop dropdowns
    this.initDesktopDropdowns();
    
    // Initialize mobile dropdowns
    this.initMobileDropdowns();

    console.log(`Dropdown menu initialized with ${this.elements.desktopDropdowns.length} desktop and ${this.elements.mobileDropdowns.length} mobile dropdowns`);
  },

  cacheElements() {
    // Desktop dropdowns (visible on larger screens)
    this.elements.desktopDropdowns = Array.from(document.querySelectorAll('.nav-item.has-dropdown'));
    
    // Mobile dropdowns (visible on smaller screens)
    this.elements.mobileDropdowns = Array.from(document.querySelectorAll('.mobile-nav-item.has-dropdown'));
  },

  initDesktopDropdowns() {
    this.elements.desktopDropdowns.forEach((dropdown, index) => {
      const trigger = dropdown.querySelector('.dropdown-trigger');
      const menu = dropdown.querySelector('.dropdown-menu');
      const content = dropdown.querySelector('.dropdown-content');
      
      if (!trigger || !menu || !content) {
        console.warn(`Desktop dropdown ${index} missing required elements`);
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
      const content = dropdown.querySelector('.mobile-dropdown-content');
      
      if (!trigger || !content) {
        console.warn(`Mobile dropdown ${index} missing required elements`);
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
        pointerEvents: 'none'
      });
      gsap.set(content, { 
        y: -10, 
        scale: 0.95,
        transformOrigin: 'top center'
      });
    } else {
      // CSS fallback
      menu.style.opacity = '0';
      menu.style.visibility = 'hidden';
      menu.style.pointerEvents = 'none';
    }
  },

  setMobileDropdownInitialState(content) {
    if (typeof gsap !== 'undefined') {
      // Use GSAP for initial state
      gsap.set(content, { 
        height: 0,
        opacity: 0,
        overflow: 'hidden'
      });
    } else {
      // CSS fallback
      content.style.maxHeight = '0';
      content.style.opacity = '0';
    }
  },

  bindDesktopDropdownEvents(dropdown, trigger, menu, content) {
    let hoverTimeout;

    // Mouse enter
    dropdown.addEventListener('mouseenter', () => {
      // Clear any pending hide timeout
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }

      // Close any other open dropdown
      if (this.state.activeDesktopDropdown && this.state.activeDesktopDropdown !== dropdown) {
        this.hideDesktopDropdown(this.state.activeDesktopDropdown);
      }

      // Show this dropdown after a short delay
      hoverTimeout = setTimeout(() => {
        this.showDesktopDropdown(dropdown, menu, content);
      }, this.config.desktopHoverDelay);

      this.state.hoverTimeouts.set(dropdown, hoverTimeout);
    });

    // Mouse leave
    dropdown.addEventListener('mouseleave', () => {
      // Clear any pending show timeout
      if (hoverTimeout) {
        clearTimeout(hoverTimeout);
      }

      // Hide dropdown after a delay
      hoverTimeout = setTimeout(() => {
        this.hideDesktopDropdown(dropdown, menu, content);
      }, this.config.desktopHideDelay);

      this.state.hoverTimeouts.set(dropdown, hoverTimeout);
    });

    // Handle clicks on dropdown items (close dropdown)
    const dropdownItems = dropdown.querySelectorAll('.dropdown-item');
    dropdownItems.forEach(item => {
      item.addEventListener('click', () => {
        this.hideDesktopDropdown(dropdown, menu, content);
      });
    });
  },

  bindMobileDropdownEvents(dropdown, trigger, content) {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const isOpen = this.state.activeMobileDropdowns.has(dropdown);
      
      if (isOpen) {
        this.hideMobileDropdown(dropdown, content);
      } else {
        this.showMobileDropdown(dropdown, content);
      }
    });

    // Handle clicks on dropdown items (close dropdown and close mobile menu)
    const dropdownItems = dropdown.querySelectorAll('.mobile-dropdown-item');
    dropdownItems.forEach(item => {
      item.addEventListener('click', () => {
        this.hideMobileDropdown(dropdown, content);
        
        // Also close the mobile menu if it's open
        if (typeof MobileMenu !== 'undefined' && MobileMenu.state && MobileMenu.state.isOpen) {
          MobileMenu.toggleMenu(false);
        }
      });
    });
  },

  showDesktopDropdown(dropdown, menu, content) {
    dropdown.classList.add('dropdown-open');
    this.state.activeDesktopDropdown = dropdown;

    if (typeof gsap !== 'undefined') {
      // GSAP animation
      const tl = gsap.timeline();
      
      tl.set(menu, { 
        visibility: 'visible',
        pointerEvents: 'all'
      })
      .to(menu, {
        opacity: 1,
        duration: this.config.animationDuration,
        ease: 'power2.out'
      }, 0)
      .to(content, {
        y: 0,
        scale: 1,
        duration: this.config.animationDuration,
        ease: 'back.out(1.7)'
      }, 0);
    } else {
      // CSS fallback
      menu.style.visibility = 'visible';
      menu.style.pointerEvents = 'all';
      menu.style.opacity = '1';
    }
  },

  hideDesktopDropdown(dropdown, menu, content) {
    if (!menu || !content) {
      // Find elements if not provided
      menu = dropdown.querySelector('.dropdown-menu');
      content = dropdown.querySelector('.dropdown-content');
    }

    dropdown.classList.remove('dropdown-open');
    
    if (this.state.activeDesktopDropdown === dropdown) {
      this.state.activeDesktopDropdown = null;
    }

    if (typeof gsap !== 'undefined') {
      // GSAP animation
      const tl = gsap.timeline();
      
      tl.to(menu, {
        opacity: 0,
        duration: this.config.animationDuration * 0.8,
        ease: 'power2.in'
      })
      .to(content, {
        y: -10,
        scale: 0.95,
        duration: this.config.animationDuration * 0.8,
        ease: 'power2.in'
      }, 0)
      .set(menu, { 
        visibility: 'hidden',
        pointerEvents: 'none'
      });
    } else {
      // CSS fallback
      menu.style.opacity = '0';
      menu.style.visibility = 'hidden';
      menu.style.pointerEvents = 'none';
    }
  },

  showMobileDropdown(dropdown, content) {
    dropdown.classList.add('dropdown-open');
    this.state.activeMobileDropdowns.add(dropdown);

    if (typeof gsap !== 'undefined') {
      // GSAP animation
      gsap.to(content, {
        height: 'auto',
        opacity: 1,
        duration: this.config.mobileAnimationDuration,
        ease: 'power2.out'
      });
    } else {
      // CSS fallback
      content.style.maxHeight = '300px';
      content.style.opacity = '1';
    }
  },

  hideMobileDropdown(dropdown, content) {
    dropdown.classList.remove('dropdown-open');
    this.state.activeMobileDropdowns.delete(dropdown);

    if (typeof gsap !== 'undefined') {
      // GSAP animation
      gsap.to(content, {
        height: 0,
        opacity: 0,
        duration: this.config.mobileAnimationDuration * 0.8,
        ease: 'power2.in'
      });
    } else {
      // CSS fallback
      content.style.maxHeight = '0';
      content.style.opacity = '0';
    }
  },

  // Close all open dropdowns
  closeAllDropdowns() {
    // Close desktop dropdown
    if (this.state.activeDesktopDropdown) {
      this.hideDesktopDropdown(this.state.activeDesktopDropdown);
    }

    // Close mobile dropdowns
    this.state.activeMobileDropdowns.forEach(dropdown => {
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
  }
};

// Track initialization to prevent double-initialization
let dropdownMenuInitialized = false;

// Safe initialization function
function initializeDropdownMenu() {
  if (dropdownMenuInitialized) {
    console.log('Dropdown menu already initialized, skipping...');
    return;
  }
  
  const hasDropdowns = document.querySelector('.has-dropdown');
  
  if (hasDropdowns) {
    console.log('Initializing dropdown menu...');
    DropdownMenu.init();
    dropdownMenuInitialized = true;
  } else {
    console.log('No dropdown elements found...');
  }
}

// Initialize when header is loaded (for pages using dynamic header loading)
document.addEventListener('headerLoaded', () => {
  console.log('Header loaded event received - checking for dropdowns');
  // Small delay to ensure DOM elements are fully ready
  setTimeout(() => initializeDropdownMenu(), 100);
});

// Fallback: Initialize when DOM is ready (for pages with static header)
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, checking for dropdown elements...');
  // Only try to initialize if we haven't already initialized via headerLoaded
  setTimeout(() => {
    if (!dropdownMenuInitialized) {
      console.log('Trying fallback dropdown initialization...');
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

// Export for global access
window.DropdownMenu = DropdownMenu;

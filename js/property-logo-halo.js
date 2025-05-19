/**
 * Property Logo Halo Animation - Apple 2025 Design System
 * Creates an elegant rainbow-like arc of partner logos over the "90+ Properties" text
 */

class PropertyLogoHalo {
  constructor() {
    // Available logos from partners carousel
    this.logoSources = [
      'image4.png',
      'image5.png',
      'image6.png',
      'image7.png',
      'image8.png',
      'image9.png',
      'image10.png',
      'image11.png',
      'image12.png',
      'image14.png',
      'image15.png',
      'image16.png',
      'image17.png',
      'image18.png',
      'image19.png',
      'image20.png',
      'image21.png',
      'image22.png',
      'image23.png',
      'image24.png',
      'image27.png',
      'image28.png',
      'image29.png',
      'image30.png',
      'image32.png',
      'image33.png',
      'image34.png',
      'image35.png',
    ];

    // Configuration
    this.config = {
      numLogos: 9, // Number of logos to display in the arc
      arcWidth: 300, // Width of the arc in pixels
      arcHeight: 100, // Reduced arc height to make it closer to the 90+ text
      animationDelay: 80, // Stagger delay between logo animations (ms)
      animationDuration: 3000, // Total animation duration (ms)
      reverseDelay: 3500, // Delay before reverse animation starts (ms)
      logoBaseUrl: 'logos/', // Base URL for logo images
      // Target all instances of 90+ Properties text
      targetSelectors: [
        '.metric-group[data-tab="2"] .metric:first-child .metric-value', // First tab
        '#investors-accordion .metric-group[data-tab="2"] .metric:first-child .metric-value', // Investors tab
        '.metric-group[data-tab="1"] .metric:first-child .metric-value', // Partner Properties in providers tab
      ],
      debug: false, // Set to true to show debug outlines
    };

    // Animation state
    this.isAnimating = false;
    this.haloElement = null;
    this.targetElement = null;
    this.logoElements = [];
    this.animationTimers = [];

    // Initialize
    this.init();
  }

  /**
   * Initialize the halo animation
   */
  init() {
    document.addEventListener('DOMContentLoaded', () => {
      // Listen for tab button clicks to trigger the animation
      const investorsTabButton = document.querySelector(
        '.tab-button[data-tab="investors"]'
      );
      if (investorsTabButton) {
        investorsTabButton.addEventListener('click', () => {
          // Short delay to allow DOM updates
          setTimeout(() => this.initHaloAnimation(), 300);
        });
      }

      // Create halo container once (will be reused)
      this.createHaloContainer();

      // Set up intersection observers for both 90+ Properties elements
      this.setupIntersectionObservers();

      // Also listen for accordion clicks that might reveal 90+ Properties
      this.setupAccordionListeners();

      // Check once after page load to see if we should trigger the animation
      setTimeout(() => {
        this.checkForActivePropertiesElement();
      }, 1500);
    });
  }

  /**
   * Check if any 90+ Properties elements are already visible and active
   */
  checkForActivePropertiesElement() {
    // Find any active metric group with 90+ Properties
    const metricGroups = document.querySelectorAll('.metric-group');
    metricGroups.forEach((group) => {
      if (group.classList.contains('active')) {
        const valueElement = group.querySelector('.metric-value');
        if (valueElement && valueElement.textContent.includes('90+')) {
          console.log('Found active 90+ element, triggering animation');
          this.initHaloAnimation();
        }
      }
    });
  }

  /**
   * Set up accordion listeners
   */
  setupAccordionListeners() {
    // Listen for accordion item clicks that might reveal 90+ Properties
    const accordionItems = document.querySelectorAll('.accordion-item');
    accordionItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        // Check if clicking this will show 90+ Properties (third item)
        if (index === 2) {
          setTimeout(() => this.checkForActivePropertiesElement(), 300);
        }
      });
    });
  }

  /**
   * Set up intersection observers to trigger the animation when 90+ Properties comes into view
   */
  setupIntersectionObservers() {
    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.25, // Trigger when at least 25% visible
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const metricGroup = entry.target.closest('.metric-group');
          if (metricGroup && metricGroup.classList.contains('active')) {
            // Only animate if the containing metric group is active
            this.initHaloAnimation();
          }
        }
      });
    }, options);

    // Observe all 90+ Properties elements once the DOM is fully loaded
    setTimeout(() => {
      this.config.targetSelectors.forEach((selector) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element) => {
          if (element && element.textContent.includes('90+')) {
            observer.observe(element);
          }
        });
      });
    }, 500); // Short delay to ensure DOM is fully processed

    // Also observe for metric-group visibility changes
    const metricGroups = document.querySelectorAll('.metric-group');
    metricGroups.forEach((group) => {
      // Create a mutation observer to watch for class changes
      const mutationObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.attributeName === 'class') {
            const targetElement = group.querySelector('.metric-value');
            if (
              group.classList.contains('active') &&
              targetElement &&
              targetElement.textContent.includes('90+')
            ) {
              // Trigger animation when a 90+ Properties metric group becomes active
              this.initHaloAnimation();
            }
          }
        });
      });

      // Start observing the metric group for class changes
      mutationObserver.observe(group, {
        attributes: true,
        attributeFilter: ['class'],
      });
    });
  }

  /**
   * Create the halo container element
   */
  createHaloContainer() {
    // Create container
    this.haloElement = document.createElement('div');
    this.haloElement.className = 'property-logo-halo-container';

    // Create halo element
    const halo = document.createElement('div');
    halo.className = 'property-logo-halo';

    // Add debug outline if debug mode is enabled
    if (this.config.debug) {
      const debugOutline = document.createElement('div');
      debugOutline.className = 'debug-outline';
      halo.appendChild(debugOutline);
    }

    this.haloElement.appendChild(halo);

    // Create logo elements
    this.createLogoElements(halo);
  }

  /**
   * Create individual logo elements
   * @param {HTMLElement} parentElement - The parent element to append logos to
   */
  createLogoElements(parentElement) {
    // Shuffle logo sources to randomize
    const shuffledLogos = this.shuffleArray([...this.logoSources]).slice(
      0,
      this.config.numLogos
    );

    // Clear existing logo elements
    this.logoElements = [];
    parentElement.querySelectorAll('.property-logo-item').forEach((item) => {
      item.remove();
    });

    // Create logo elements
    shuffledLogos.forEach((logo, index) => {
      // Create container
      const logoItem = document.createElement('div');
      logoItem.className = 'property-logo-item';
      logoItem.id = `property-logo-${index}`;

      // Create image
      const img = document.createElement('img');
      img.src = `${this.config.logoBaseUrl}${logo}`;
      img.alt = 'Partner Logo';
      img.loading = 'lazy';

      // Append elements
      logoItem.appendChild(img);
      parentElement.appendChild(logoItem);

      // Store reference
      this.logoElements.push(logoItem);

      // Position logo in arc formation using CSS variables
      this.positionLogoInArc(logoItem, index);
    });
  }

  /**
   * Position logo in a rainbow-like arc formation using CSS variables
   * @param {HTMLElement} logoElement - The logo element to position
   * @param {number} index - Index of the logo element
   */
  positionLogoInArc(logoElement, index) {
    // For a perfect semi-circle arc
    const totalLogos = this.config.numLogos;

    // Calculate angle in radians, spanning from 0 to 180 degrees (π radians)
    // We want logos evenly spaced across the entire semi-circle
    const angle = (Math.PI * index) / (totalLogos - 1);

    // Use the same radius for width and height to ensure perfect circle geometry
    const radius = 130; // Fixed radius in pixels for consistency

    // Perfect circular math: x = r * cos(θ), y = r * sin(θ)
    // For a semi-circle arc starting at left (180°) and ending at right (0°)
    const x = radius * Math.cos(angle);
    const y = -radius * Math.sin(angle); // Negative because CSS y-axis goes down

    // Set CSS variables for the animation keyframes to use
    logoElement.style.setProperty('--logo-x', `${x}px`);
    logoElement.style.setProperty('--logo-y', `${y}px`);

    // Set initial position (hidden)
    logoElement.style.transform = `translate(${x}px, ${y}px) scale(0)`;

    // No individual animation delays - unified animation
    logoElement.style.animationDelay = '0s';
  }

  /**
   * Initialize halo animation
   */
  initHaloAnimation() {
    // Check if already animating
    if (this.isAnimating) return;

    // Find the currently active metric group that contains '90+ Properties' text
    let targetElement = null;
    let valueElement = null;

    // Check both possible locations where 90+ Properties might appear
    this.config.targetSelectors.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        if (
          element &&
          element.textContent.includes('90+') &&
          this.isElementVisible(element)
        ) {
          // Find the metric group containing this element
          const metricGroup = element.closest('.metric-group');
          if (metricGroup && metricGroup.classList.contains('active')) {
            targetElement = metricGroup;
            valueElement = element;
          }
        }
      });
    });

    if (!targetElement || !valueElement) return;

    console.log('Value element found, initializing halo animation');

    // Get the absolute position of the 90+ element relative to the viewport
    const valueRect = valueElement.getBoundingClientRect();

    // Position the halo container absolutely in the viewport at the 90+ text position
    this.haloElement.style.top = '0';
    this.haloElement.style.left = '0';
    this.haloElement.style.width = '100%';
    this.haloElement.style.height = '100%';

    // Get the halo element and position it properly at the 90+ text position
    const halo = this.haloElement.querySelector('.property-logo-halo');

    // Position halo at the exact coordinates of the 90+ text in the viewport
    halo.style.top = `${valueRect.top + window.scrollY - 20}px`; // Adjusted up slightly
    halo.style.left = `${
      valueRect.left + valueRect.width / 2 + window.scrollX
    }px`;

    // Add to body instead of metric container to prevent clipping
    document.body.appendChild(this.haloElement);

    // Set unified animation delay for all elements
    this.logoElements.forEach((logo) => {
      // All logos appear together with no staggered delay
      logo.style.animationDelay = '0s';
    });

    // Store reference to target (for cleanup purposes)
    this.targetElement = targetElement;

    // Force a reflow to ensure CSS animations trigger properly
    void this.haloElement.offsetWidth;

    // Start animation
    this.startAnimation();
  }

  /**
   * Check if an element is visible in the viewport
   * @param {HTMLElement} element - Element to check visibility
   * @returns {boolean} True if element is visible
   */
  isElementVisible(element) {
    if (!element) return false;

    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <=
        (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }

  /**
   * Start the halo animation
   */
  startAnimation() {
    // Clear any existing animation timers
    this.clearAnimationTimers();

    // Set animation state
    this.isAnimating = true;

    // Get the halo element
    const halo = this.haloElement.querySelector('.property-logo-halo');

    // Remove any existing animation classes
    halo.classList.remove('animating', 'reverse');

    // Force repaint
    void halo.offsetWidth;

    // Add animation class
    halo.classList.add('animating');

    console.log('Animation started with', this.logoElements.length, 'logos');

    // Schedule reverse animation after delay
    const reverseTimer = setTimeout(() => {
      console.log('Reversing animation');
      // Add reverse animation class
      halo.classList.add('reverse');

      // Reset after animation completes
      const resetTimer = setTimeout(() => this.resetAnimation(), 1200);
      this.animationTimers.push(resetTimer);
    }, this.config.reverseDelay);

    this.animationTimers.push(reverseTimer);
  }

  /**
   * Clear all animation timers
   */
  clearAnimationTimers() {
    this.animationTimers.forEach((timer) => clearTimeout(timer));
    this.animationTimers = [];
  }

  /**
   * Reset animation state
   */
  resetAnimation() {
    // Remove halo from DOM (from body since we appended it there)
    if (this.haloElement.parentNode) {
      this.haloElement.parentNode.removeChild(this.haloElement);
    }

    // Reset animation classes
    const halo = this.haloElement.querySelector('.property-logo-halo');
    halo.classList.remove('animating', 'reverse');

    // Reset state
    this.isAnimating = false;
    this.targetElement = null;

    // Allow the animation to be triggered again after a short delay
    setTimeout(() => {
      // Create a fresh set of logos for next animation
      this.createLogoElements(halo);
    }, 1000);
  }

  /**
   * Shuffle array
   * @param {Array} array - Array to shuffle
   * @returns {Array} Shuffled array
   */
  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}

// Initialize the halo animation
// const propertyLogoHalo = new PropertyLogoHalo();

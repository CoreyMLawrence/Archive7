/**
 * Property Image Preloader Module
 * Handles preloading of property images for improved performance and smooth scrolling
 */

class PropertyImagePreloader {
  constructor() {
    this.preloadedImages = new Set();
    this.preloadQueue = [];
    this.isPreloading = false;
    this.maxConcurrentPreloads = 10;
    this.activePreloads = 0;
    this.preloadDelay = 500; // Wait 500ms after page load
  }

  /**
   * Initialize preloading after page load
   * @param {Array} properties - Properties data for preloading
   */
  init(properties) {
    // Wait for page to fully load before starting preload
    if (document.readyState === 'complete') {
      setTimeout(() => this.startPreloading(properties), this.preloadDelay);
    } else {
      window.addEventListener('load', () => {
        setTimeout(() => this.startPreloading(properties), this.preloadDelay);
      });
    }
  }

  /**
   * Start the preloading process
   * @param {Array} properties - Properties data
   */
  async startPreloading(properties) {
    if (this.isPreloading) return;

    console.log(
      'Starting image preloading for',
      properties.length,
      'properties...'
    );
    this.isPreloading = true;

    // Build preload queue with multiple image formats per property
    this.buildPreloadQueue(properties);

    // Start preloading with concurrency control
    this.processPreloadQueue();
  }

  /**
   * Build queue of images to preload
   * @param {Array} properties - Properties data
   */
  buildPreloadQueue(properties) {
    properties.forEach((property) => {
      // Primary image (what's displayed in the card)
      const primaryImage = `./${property.id}/1.webp`;
      this.preloadQueue.push({
        url: primaryImage,
        propertyId: property.id,
        priority: 'high',
        type: 'primary',
      });

      // Additional images for carousel (2-5)
      for (let i = 2; i <= 5; i++) {
        this.preloadQueue.push({
          url: `./${property.id}/${i}.webp`,
          propertyId: property.id,
          priority: 'medium',
          type: 'carousel',
        });
      }

      // Fallback formats (jpg, jpeg, png) for primary image
      ['jpg', 'jpeg', 'png'].forEach((ext) => {
        this.preloadQueue.push({
          url: `./${property.id}/1.${ext}`,
          propertyId: property.id,
          priority: 'low',
          type: 'fallback',
        });
      });
    });

    // Sort by priority (high first, then medium, then low)
    this.preloadQueue.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * Process the preload queue with concurrency control
   */
  async processPreloadQueue() {
    while (this.preloadQueue.length > 0 && this.isPreloading) {
      if (this.activePreloads < this.maxConcurrentPreloads) {
        const imageData = this.preloadQueue.shift();
        this.preloadImage(imageData);
      } else {
        // Wait a bit before checking again
        await this.sleep(100);
      }
    }
  }

  /**
   * Preload a single image
   * @param {Object} imageData - Image data object
   */
  async preloadImage(imageData) {
    if (this.preloadedImages.has(imageData.url)) {
      return; // Already preloaded
    }

    this.activePreloads++;

    return new Promise((resolve) => {
      const img = new Image();

      img.onload = () => {
        this.preloadedImages.add(imageData.url);
        console.log(`✓ Preloaded: ${imageData.url} (${imageData.type})`);
        this.activePreloads--;
        this.continuePreloading();
        resolve(true);
      };

      img.onerror = () => {
        // Silently fail for images that don't exist
        this.activePreloads--;
        this.continuePreloading();
        resolve(false);
      };

      // Use requestIdleCallback to be even more performance-friendly
      if (window.requestIdleCallback) {
        requestIdleCallback(() => {
          img.src = imageData.url;
        });
      } else {
        img.src = imageData.url;
      }
    });
  }

  /**
   * Continue processing the queue
   */
  continuePreloading() {
    // Use requestIdleCallback to avoid blocking the main thread
    if (window.requestIdleCallback) {
      requestIdleCallback(() => {
        this.processPreloadQueue();
      });
    } else {
      setTimeout(() => {
        this.processPreloadQueue();
      }, 10);
    }
  }

  /**
   * Check if an image is preloaded
   * @param {string} url - Image URL to check
   * @returns {boolean}
   */
  isImagePreloaded(url) {
    return this.preloadedImages.has(url);
  }

  /**
   * Stop preloading (for cleanup)
   */
  stop() {
    this.isPreloading = false;
    this.preloadQueue = [];
  }

  /**
   * Utility sleep function
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Preload additional images for a property when it comes into view
   * @param {string} propertyId - Property ID
   */
  preloadAdditionalImages(propertyId) {
    const additionalImages = [
      `./${propertyId}/2.webp`,
      `./${propertyId}/3.webp`,
      `./${propertyId}/4.webp`,
    ];

    additionalImages.forEach((url) => {
      if (!this.isImagePreloaded(url)) {
        const img = new Image();
        img.onload = () => {
          this.preloadedImages.add(url);
        };
        img.onerror = () => {
          // Silently fail
        };
        img.src = url;
      }
    });
  }
}

/**
 * Handle image load event with performance optimization
 * @param {HTMLImageElement} img - The image element
 * @param {string} propertyId - Property ID for debugging
 */
function handleImageLoad(img, propertyId) {
  // Use global preloader instance
  const preloader = window.imagePreloader || window.globalImagePreloader;

  if (!preloader) {
    console.warn('Image preloader not found, using fallback behavior');
    img.style.opacity = '1';
    img.style.transition = 'opacity 0.3s ease';
    return;
  }

  // Check if image was preloaded
  const wasPreloaded = preloader.isImagePreloaded(img.src);

  if (wasPreloaded) {
    // Image was preloaded, show immediately
    img.style.opacity = '1';
    img.style.transition = 'none';
  } else {
    // Image wasn't preloaded, use smooth transition
    img.style.opacity = '1';
    img.style.transition = 'opacity 0.3s ease';
  }

  // Add to preloaded cache for future reference
  preloader.preloadedImages.add(img.src);
}

/**
 * Setup intersection observer for additional image preloading
 */
function setupIntersectionObserver() {
  if (!window.IntersectionObserver) return;

  // Use global preloader instance
  const preloader = window.imagePreloader || window.globalImagePreloader;

  if (!preloader) {
    console.warn('Image preloader not found for intersection observer');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const card = entry.target;
          const propertyId = card.getAttribute('data-property-id');

          if (propertyId) {
            // Preload additional images for this property
            preloader.preloadAdditionalImages(propertyId);
          }

          // Stop observing this card
          observer.unobserve(card);
        }
      });
    },
    {
      rootMargin: '100px 0px', // Start loading when card is 100px away from viewport
      threshold: 0.1,
    }
  );

  // Observe all property cards
  document.querySelectorAll('.property-card').forEach((card) => {
    observer.observe(card);
  });
}

// Global functions for browser usage
window.PropertyImagePreloader = PropertyImagePreloader;
window.handleImageLoad = handleImageLoad;
window.setupIntersectionObserver = setupIntersectionObserver;

/**
 * Property Image Preloader Module
 * Handles preloading of property images for improved performance and smooth scrolling
 */

class PropertyImagePreloader {
  constructor() {
    this.preloadedImages = new Set();
    this.preloadQueue = [];
    this.isPreloading = false;
    this.maxConcurrentPreloads = 20; // Increased from 15 for faster loading
    this.activePreloads = 0;
    this.preloadDelay = 50; // Reduced from 100 for faster startup
    this.readyCards = new Set(); // Track which cards are ready for display
    this.cardObserver = null; // Intersection observer for cards
    this.preloadObserver = null; // Intersection observer for preloading
    this.backgroundObserver = null; // Background observer for far-away cards
    this.loadingPromises = new Map(); // Track loading promises per property
    this.totalProperties = 0; // Track total number of properties
    this.preloadedCount = 0; // Track how many are preloaded
    this.preloadAllImagesDirectly = true; // New flag to force preloading of all images
  }
  /**
   * Initialize preloading after page load
   * @param {Array} properties - Properties data for preloading
   */
  init(properties) {
    // Set up intersection observer for advanced preloading
    this.setupIntersectionObservers();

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
   * Setup intersection observers for smart preloading
   */
  setupIntersectionObservers() {
    if (!window.IntersectionObserver) return;

    // Observer for preloading images well before cards come into view
    this.preloadObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const card = entry.target;
            const propertyId = card.getAttribute('data-property-id');

            if (propertyId) {
              // Immediately preload the primary image for this card
              this.preloadPropertyImages(propertyId, 'urgent');
              
              // Also preload additional images for this property
              this.preloadAdditionalImages(propertyId);
            }
          }
        });
      },
      {
        rootMargin: '1500px 0px', // Dramatically increased to 1500px (several screens away)
        threshold: 0,
      }
    );

    // Observer for marking cards as ready for animation
    this.cardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const card = entry.target;
            const propertyId = card.getAttribute('data-property-id');

            if (propertyId) {
              this.ensureCardReady(card, propertyId);
            }
          }
        });
      },
      {
        rootMargin: '500px 0px', // Increased from 300px
        threshold: 0,
      }
    );

    // Background preloader for cards that are even further away
    this.backgroundObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const card = entry.target;
            const propertyId = card.getAttribute('data-property-id');

            if (propertyId) {
              // Queue for background loading (lowest priority)
              this.preloadPropertyImages(propertyId, 'background');
            }
          }
        });
      },
      {
        rootMargin: '2500px 0px', // Even further away (about 8-10 screen heights)
        threshold: 0,
      }
    );
  }
  /**
   * Start the preloading process
   * @param {Array} properties - Properties data
   */
  async startPreloading(properties) {
    if (this.isPreloading) return;

    this.totalProperties = properties.length;
    console.log(
      'Starting enhanced image preloading for',
      properties.length,
      'properties...'
    );
    this.isPreloading = true;

    // Build preload queue with multiple image formats per property
    this.buildPreloadQueue(properties);

    // Start observing all property cards for smart preloading
    this.observePropertyCards();

    // Immediately start preloading the first batch of images
    this.preloadFirstBatch(properties);
    
    // If we want to aggressively preload all images directly
    if (this.preloadAllImagesDirectly) {
      this.preloadAllProperties(properties);
    }

    // Start preloading with concurrency control
    this.processPreloadQueue();
    
    // Setup periodic check to ensure all cards are ready
    this.setupPeriodicReadinessCheck();
  }

  /**
   * Preload all properties regardless of viewport position
   * @param {Array} properties - Properties data
   */
  preloadAllProperties(properties) {
    // Schedule all properties for preloading with staggered delays
    properties.forEach((property, index) => {
      const delay = Math.min(50 + (index * 20), 2000); // Cap at 2 seconds for very long lists
      setTimeout(() => {
        // Check if already preloaded before queuing again
        if (!this.isCardReady(property.id)) {
          this.preloadPropertyImages(property.id, 'background');
        }
      }, delay);
    });
    
    console.log(`Scheduled all ${properties.length} properties for background preloading`);
  }
  
  /**
   * Setup periodic check to ensure all cards are ready
   */
  setupPeriodicReadinessCheck() {
    // Check every second to make sure cards are getting loaded
    const readinessInterval = setInterval(() => {
      const readyCount = this.getReadyCardsCount();
      const percentage = Math.round((readyCount / this.totalProperties) * 100);
      
      console.log(`Preload status: ${readyCount}/${this.totalProperties} properties ready (${percentage}%)`);
      
      // Find any cards in or near viewport that aren't ready and force load them
      this.forceLoadVisibleCards();
      
      // Stop checking once all cards are ready or after 30 seconds
      if (readyCount >= this.totalProperties || this.readinessCheckCount > 30) {
        clearInterval(readinessInterval);
        console.log('Preloading complete or timed out');
      }
      
      this.readinessCheckCount++;
    }, 1000);
    
    this.readinessCheckCount = 0;
  }
  
  /**
   * Force load any cards that are in or near viewport but not ready yet
   */
  forceLoadVisibleCards() {
    const cards = document.querySelectorAll('.property-card:not([data-ready="true"])');
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const isNearViewport = rect.bottom > -1000 && rect.top < window.innerHeight + 1000;
      
      if (isNearViewport) {
        const propertyId = card.getAttribute('data-property-id');
        if (propertyId && !this.isCardReady(propertyId)) {
          console.log(`Force loading card ${propertyId} as it's near viewport but not ready`);
          this.preloadPropertyImages(propertyId, 'urgent');
          // Immediately mark as ready to prevent blank cards
          setTimeout(() => {
            if (!this.isCardReady(propertyId)) {
              this.markCardReady(card, propertyId);
            }
          }, 300);
        }
      }
    });
  }

  /**
   * Preload the first batch of images immediately
   * @param {Array} properties - Properties data
   */
  preloadFirstBatch(properties) {
    // Preload first 16 properties immediately for instant display
    const firstBatch = properties.slice(0, 16);
    firstBatch.forEach((property, index) => {
      // Use urgent priority for all of them
      const priority = 'urgent';
      setTimeout(() => {
        this.preloadPropertyImages(property.id, 'priority');
      }, index * 20); // Reduced stagger timing
    });
  }

  /**
   * Start observing property cards for intersection-based preloading
   */
  observePropertyCards() {
    if (!this.preloadObserver || !this.cardObserver || !this.backgroundObserver)
      return;

    // Wait for cards to be in DOM
    setTimeout(() => {
      const cards = document.querySelectorAll('.property-card');
      cards.forEach((card) => {
        this.preloadObserver.observe(card);
        this.cardObserver.observe(card);
        this.backgroundObserver.observe(card);
      });
      console.log(
        `Observing ${cards.length} property cards for smart preloading (with background loading)`
      );
    }, 100);
  }
  /**
   * Build queue of images to preload
   * @param {Array} properties - Properties data
   */
  buildPreloadQueue(properties) {
    // Prioritize first few properties for immediate loading
    const priorityCount = Math.min(12, properties.length);

    properties.forEach((property, index) => {
      const isPriority = index < priorityCount;

      // Primary image (what's displayed in the card)
      const primaryImage = `./${property.id}/1.webp`;
      this.preloadQueue.push({
        url: primaryImage,
        propertyId: property.id,
        priority: isPriority ? 'urgent' : 'high',
        type: 'primary',
      });

      // Additional images for carousel (2-5) - lower priority
      for (let i = 2; i <= 5; i++) {
        this.preloadQueue.push({
          url: `./${property.id}/${i}.webp`,
          propertyId: property.id,
          priority: isPriority ? 'medium' : 'low',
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

    // Sort by priority (urgent first, then high, medium, low)
    this.preloadQueue.sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  /**
   * Preload images for a specific property with priority
   * @param {string} propertyId - Property ID
   * @param {string} mode - 'priority' or 'background'
   */
  async preloadPropertyImages(propertyId, mode = 'background') {
    // Check if already loaded or loading
    if (this.loadingPromises.has(propertyId)) {
      return this.loadingPromises.get(propertyId);
    }

    const imagePromises = [];
    const imagesToLoad = [
      `./${propertyId}/1.webp`,
      `./${propertyId}/1.jpg`,
      `./${propertyId}/1.jpeg`,
      `./${propertyId}/1.png`,
    ];

    const loadingPromise = new Promise(async (resolve) => {
      let successfulLoad = false;

      // Try each image format until one loads
      for (const imageUrl of imagesToLoad) {
        if (this.preloadedImages.has(imageUrl)) {
          successfulLoad = true;
          break;
        }

        try {
          const loaded = await this.preloadSingleImage(imageUrl, mode);
          if (loaded) {
            successfulLoad = true;
            break;
          }
        } catch (error) {
          // Continue to next format
        }
      }

      if (successfulLoad) {
        this.readyCards.add(propertyId);
        console.log(`✓ Property ${propertyId} images ready`);
      }

      resolve(successfulLoad);
    });

    this.loadingPromises.set(propertyId, loadingPromise);
    return loadingPromise;
  }

  /**
   * Ensure a card is ready for display
   * @param {HTMLElement} card - Property card element
   * @param {string} propertyId - Property ID
   */
  async ensureCardReady(card, propertyId) {
    // If card is already ready, mark it immediately
    if (this.readyCards.has(propertyId)) {
      this.markCardReady(card, propertyId);
      return;
    }

    // Otherwise preload images and then mark ready
    try {
      await this.preloadPropertyImages(propertyId, 'priority');
      this.markCardReady(card, propertyId);
    } catch (error) {
      // Even if preload fails, show the card to avoid blank spaces
      console.warn(
        `Failed to preload images for ${propertyId}, showing anyway`
      );
      this.markCardReady(card, propertyId);
    }
  }

  /**
   * Mark a card as ready for display
   * @param {HTMLElement} card - Property card element
   * @param {string} propertyId - Property ID
   */
  markCardReady(card, propertyId) {
    if (!card) return;

    card.setAttribute('data-ready', 'true');
    card.classList.add('card-ready');

    // Emit event for animation system
    const event = new CustomEvent('cardReady', {
      detail: { propertyId, card },
    });
    document.dispatchEvent(event);
  }
  /**
   * Process the preload queue with concurrency control
   */
  async processPreloadQueue() {
    while (this.preloadQueue.length > 0 && this.isPreloading) {
      if (this.activePreloads < this.maxConcurrentPreloads) {
        const imageData = this.preloadQueue.shift();
        this.preloadSingleImage(imageData.url, 'background');
      } else {
        // Wait a bit before checking again
        await this.sleep(50); // Reduced wait time
      }
    }
  }
  /**
   * Preload a single image with promise-based approach
   * @param {string} imageUrl - Image URL to preload
   * @param {string} mode - 'priority' or 'background'
   */
  async preloadSingleImage(imageUrl, mode = 'background') {
    if (this.preloadedImages.has(imageUrl)) {
      return true; // Already preloaded
    }

    return new Promise((resolve) => {
      const img = new Image();

      const cleanup = () => {
        if (mode === 'background') {
          this.activePreloads--;
          this.continuePreloading();
        }
      };

      img.onload = () => {
        this.preloadedImages.add(imageUrl);
        this.preloadedCount++;
        if (mode === 'urgent' || mode === 'priority') {
          console.log(`✓ Preloaded: ${imageUrl} (${mode})`);
        }
        cleanup();
        resolve(true);
      };

      img.onerror = () => {
        // On error, try a direct fetch as a fallback
        fetch(imageUrl)
          .then(response => {
            if (response.ok) {
              this.preloadedImages.add(imageUrl);
              console.log(`✓ Fallback preloaded: ${imageUrl} (${mode})`);
              resolve(true);
            } else {
              resolve(false);
            }
          })
          .catch(() => resolve(false))
          .finally(cleanup);
      };

      if (mode === 'background') {
        this.activePreloads++;
      }

      // Prioritize urgent and priority loading
      if (mode === 'urgent') {
        img.src = imageUrl;
      } else if (mode === 'priority') {
        img.src = imageUrl;
      } else if (window.requestIdleCallback) {
        requestIdleCallback(() => {
          img.src = imageUrl;
        });
      } else {
        setTimeout(() => {
          img.src = imageUrl;
        }, 0);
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
   * Check if a property card is ready for display
   * @param {string} propertyId - Property ID to check
   * @returns {boolean}
   */
  isCardReady(propertyId) {
    return this.readyCards.has(propertyId);
  }

  /**
   * Get ready cards count
   * @returns {number}
   */
  getReadyCardsCount() {
    return this.readyCards.size;
  }

  /**
   * Stop preloading (for cleanup)
   */
  stop() {
    this.isPreloading = false;
    this.preloadQueue = [];

    // Disconnect observers
    if (this.preloadObserver) {
      this.preloadObserver.disconnect();
      this.preloadObserver = null;
    }

    if (this.cardObserver) {
      this.cardObserver.disconnect();
      this.cardObserver = null;
    }

    if (this.backgroundObserver) {
      this.backgroundObserver.disconnect();
      this.backgroundObserver = null;
    }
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

  // Mark the property as having a loaded image
  if (propertyId) {
    const card = img.closest('.property-card');
    if (card && !preloader.isCardReady(propertyId)) {
      preloader.markCardReady(card, propertyId);
    }
  }
}

// Global functions for browser usage
window.PropertyImagePreloader = PropertyImagePreloader;
window.handleImageLoad = handleImageLoad;

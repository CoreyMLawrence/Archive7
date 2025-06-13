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
    this.suppressErrors = true; // Flag to suppress error logging
    this.observer = null; // MutationObserver for dynamic images
    this.imageExistenceCache = new Map(); // Cache for image existence checks
    this.skipExistenceCheck = true; // Skip existence checking to avoid 404s
    this.smartFiltering = true; // Enable smart filtering to reduce 404s
    
    // Set up global error handler for image errors
    if (this.suppressErrors) {
      this.setupGlobalErrorSuppression();
    }
  }

  /**
   * Smart filter to only attempt loading images that are likely to exist
   * @param {string} imageUrl - Image URL to check
   * @returns {boolean} - True if image should be attempted
   */
  shouldAttemptImage(imageUrl) {
    if (!this.smartFiltering) return true;
    
    // Extract property ID and image number/type from URL
    const match = imageUrl.match(/\.\/([^\/]+)\/(\d+|[^\/]+)\.(webp|jpg|jpeg|png)$/);
    if (!match) return true;
    
    const [, propertyId, imageNum, extension] = match;
    
    // Only load primary images (1.webp) by default
    if (imageNum === '1' && extension === 'webp') {
      return true;
    }
    
    // Skip additional images (2-5) unless we know they exist
    if (['2', '3', '4', '5'].includes(imageNum)) {
      return false; // Skip these to avoid 404s
    }
    
    // Skip fallback formats unless primary failed
    if (['jpg', 'jpeg', 'png'].includes(extension)) {
      const primaryUrl = `./${propertyId}/1.webp`;
      return this.preloadedImages.has(primaryUrl) === false; // Only try if webp failed
    }
    
    return true;
  }

  /**
   * Check if an image exists before attempting to load it
   * @param {string} imageUrl - URL to check
   * @returns {Promise<boolean>} - True if image exists
   */
  async checkImageExists(imageUrl) {
    // Skip existence checking to completely avoid 404s in console
    if (this.skipExistenceCheck) {
      return true; // Always return true, let the Image loading handle failures silently
    }

    // Check cache first
    if (this.imageExistenceCache.has(imageUrl)) {
      return this.imageExistenceCache.get(imageUrl);
    }

    // If we really need to check, do it silently
    try {
      const response = await fetch(imageUrl, { 
        method: 'HEAD',
        cache: 'force-cache'
      });
      const exists = response.ok;
      this.imageExistenceCache.set(imageUrl, exists);
      return exists;
    } catch (error) {
      this.imageExistenceCache.set(imageUrl, false);
      return false;
    }
  }

  /**
   * Set up global error suppression for images (fallback)
   */
  setupGlobalErrorSuppression() {
    // Enhanced error suppression for Image objects
    const originalImage = Image;
    const self = this;
    
    window.Image = function() {
      const img = new originalImage();
      
      // Add comprehensive error suppression
      img.addEventListener('error', function(e) {
        self.silenceError(e);
      }, { capture: true, passive: true });
      
      // Override onerror as well
      const originalOnerror = img.onerror;
      img.onerror = function(e) {
        self.silenceError(e);
        if (originalOnerror) {
          return originalOnerror.call(this, e);
        }
        return false;
      };
      
      return img;
    };
    window.Image.prototype = originalImage.prototype;

    // Global error handler for any remaining errors
    window.addEventListener('error', function(e) {
      if (e.target && e.target.tagName === 'IMG') {
        self.silenceError(e);
      }
    }, true);
  }

  // Enhanced error silencing method
  silenceError(event) {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    if (event && typeof event.stopPropagation === 'function') {
      event.stopPropagation();
    }
    if (event && typeof event.stopImmediatePropagation === 'function') {
      event.stopImmediatePropagation();
    }
    return false;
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
  }
  
  /**
   * Setup periodic check to ensure all cards are ready
   */
  setupPeriodicReadinessCheck() {
    // Check every second to make sure cards are getting loaded
    const readinessInterval = setInterval(() => {
      const readyCount = this.getReadyCardsCount();
      
      // Find any cards in or near viewport that aren't ready and force load them
      this.forceLoadVisibleCards();
      
      // Stop checking once all cards are ready or after 30 seconds
      if (readyCount >= this.totalProperties || this.readinessCheckCount > 30) {
        clearInterval(readinessInterval);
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

      // Primary image (what's displayed in the card) - always include
      const primaryImage = `./${property.id}/1.webp`;
      this.preloadQueue.push({
        url: primaryImage,
        propertyId: property.id,
        priority: isPriority ? 'urgent' : 'high',
        type: 'primary',
      });

      // Skip additional images and fallbacks to reduce 404s
      if (!this.smartFiltering) {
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
      }
    });

    // Sort by priority (urgent first, then high, medium, low)
    this.preloadQueue.sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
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

    // Smart filtering to avoid 404s
    if (!this.shouldAttemptImage(imageUrl)) {
      return false; // Skip this image
    }

    return new Promise((resolve) => {
      const img = new Image();

      const cleanup = () => {
        if (mode === 'background') {
          this.activePreloads--;
          this.continuePreloading();
        }
      };

      // Enhanced error handling with console suppression
      const handleError = (e) => {
        this.silenceError(e);
        cleanup();
        resolve(false);
      };

      img.addEventListener('error', handleError, { once: true, capture: true });
      img.onerror = handleError;

      img.onload = () => {
        this.preloadedImages.add(imageUrl);
        this.preloadedCount++;
        cleanup();
        resolve(true);
      };

      img.onabort = () => {
        cleanup();
        resolve(false);
      };

      if (mode === 'background') {
        this.activePreloads++;
      }

      // Set src directly - errors will be handled silently
      try {
        img.src = imageUrl;
      } catch (error) {
        cleanup();
        resolve(false);
      }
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

    // Only try primary webp image initially to avoid 404s
    const primaryImage = `./${propertyId}/1.webp`;
    
    const loadingPromise = new Promise(async (resolve) => {
      let successfulLoad = false;

      try {
        const loaded = await this.preloadSingleImage(primaryImage, mode);
        if (loaded) {
          successfulLoad = true;
        } else {
          // If webp fails, try fallback formats
          const fallbackImages = [
            `./${propertyId}/1.jpg`,
            `./${propertyId}/1.jpeg`,
            `./${propertyId}/1.png`,
          ];
          
          for (const imageUrl of fallbackImages) {
            try {
              const fallbackLoaded = await this.preloadSingleImage(imageUrl, mode);
              if (fallbackLoaded) {
                successfulLoad = true;
                break;
              }
            } catch (error) {
              // Continue to next format
            }
          }
        }
      } catch (error) {
        // Handle any errors
      }

      if (successfulLoad) {
        this.readyCards.add(propertyId);
      } else {
        // Even if no image loads, mark as ready to avoid blank cards
        this.readyCards.add(propertyId);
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
    
    // Clear existence cache
    this.imageExistenceCache.clear();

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

    // Disconnect MutationObserver
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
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
   * Preload additional images for a property when it comes into view
   * @param {string} propertyId - Property ID
   */
  async preloadAdditionalImages(propertyId) {
    // Skip additional images if smart filtering is enabled to avoid 404s
    if (this.smartFiltering) {
      return; // Don't attempt additional images
    }

    const additionalImages = [
      `./${propertyId}/2.webp`,
      `./${propertyId}/3.webp`,
      `./${propertyId}/4.webp`,
    ];

    // Load directly without existence checking
    for (const url of additionalImages) {
      if (!this.isImagePreloaded(url)) {
        this.preloadSingleImage(url, 'background');
      }
    }
  }

  /**
   * Enable or disable smart filtering
   * @param {boolean} enabled - Whether to enable smart filtering
   */
  setSmartFiltering(enabled) {
    this.smartFiltering = enabled;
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
    img.style.opacity = '1';
    img.style.transition = 'opacity 0.3s ease';
    return;
  }

  // Add comprehensive error suppression
  if (!img.hasErrorListener) {
    const handleError = (e) => {
      preloader.silenceError(e);
    };
    
    img.addEventListener('error', handleError, { once: true, capture: true });
    img.onerror = handleError;
    img.hasErrorListener = true;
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

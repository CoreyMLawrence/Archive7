/**
 * Simple Property Image Preloader
 * Only preloads primary images (1.webp) for the grid page
 */

class PropertyImagePreloader {
  constructor() {
    this.preloadedImages = new Set();
    this.readyCards = new Set();
    this.loadingPromises = new Map();
    this.isPreloading = false;
    this.maxConcurrentPreloads = 8; // Reduced for simplicity
    this.activePreloads = 0;
  }

  /**
   * Initialize preloading after grid is created
   * @param {Array} properties - Properties data for preloading
   */
  init(properties) {
    if (this.isPreloading) return;
    this.isPreloading = true;

    // Start preloading immediately - no delays needed
    this.preloadPrimaryImages(properties);
  }

  /**
   * Preload only the primary images for all properties
   * @param {Array} properties - Properties data
   */
  async preloadPrimaryImages(properties) {
    // Preload first batch immediately for visible cards
    const firstBatch = properties.slice(0, 12);
    const remainingBatch = properties.slice(12);

    // Load first batch with higher priority
    firstBatch.forEach((property, index) => {
      setTimeout(() => {
        this.preloadSingleImage(property.id);
      }, index * 10);
    });

    // Load remaining images with slight delay to avoid blocking
    remainingBatch.forEach((property, index) => {
      setTimeout(() => {
        this.preloadSingleImage(property.id);
      }, 200 + index * 25);
    });
  }

  /**
   * Preload a single property's primary image
   * @param {string} propertyId - Property ID
   * @returns {Promise<boolean>} - Success status
   */
  async preloadSingleImage(propertyId) {
    // Check if already loaded or loading
    if (this.loadingPromises.has(propertyId)) {
      return this.loadingPromises.get(propertyId);
    }

    // Only load the primary webp image
    const imageUrl = `./${propertyId}/1.webp`;

    if (this.preloadedImages.has(imageUrl)) {
      this.readyCards.add(propertyId);
      return true;
    }

    // Wait if too many concurrent loads
    while (this.activePreloads >= this.maxConcurrentPreloads) {
      await this.sleep(50);
    }

    const loadingPromise = new Promise((resolve) => {
      const img = new Image();
      this.activePreloads++;

      const cleanup = () => {
        this.activePreloads--;
      };

      const handleError = () => {
        cleanup();
        // Mark as ready even if image fails to avoid blank cards
        this.readyCards.add(propertyId);
        resolve(false);
      };

      const handleSuccess = () => {
        cleanup();
        this.preloadedImages.add(imageUrl);
        this.readyCards.add(propertyId);
        resolve(true);
      };

      // Set up error handling that won't spam console
      img.addEventListener('error', handleError, { once: true, passive: true });
      img.addEventListener('load', handleSuccess, { once: true, passive: true });

      // Start loading
      img.src = imageUrl;
    });

    this.loadingPromises.set(propertyId, loadingPromise);
    return loadingPromise;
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
   * Force mark a card as ready (fallback)
   * @param {string} propertyId - Property ID
   */
  markCardReady(propertyId) {
    this.readyCards.add(propertyId);
  }

  /**
   * Utility sleep function
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Stop preloading (for cleanup)
   */
  stop() {
    this.isPreloading = false;
    this.loadingPromises.clear();
  }
}

/**
 * Simple image load handler
 * @param {HTMLImageElement} img - The image element
 * @param {string} propertyId - Property ID for debugging
 */
function handleImageLoad(img, propertyId) {
  const preloader = window.imagePreloader || window.globalImagePreloader;

  if (!preloader) {
    img.style.opacity = '1';
    img.style.transition = 'opacity 0.3s ease';
    return;
  }

  // Suppress error logging
  if (!img.hasErrorHandler) {
    img.addEventListener('error', (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, { once: true, passive: true });
    img.hasErrorHandler = true;
  }

  // Show image with appropriate transition
  const wasPreloaded = preloader.isImagePreloaded(img.src);
  img.style.opacity = '1';
  img.style.transition = wasPreloaded ? 'none' : 'opacity 0.3s ease';

  // Update preloader cache
  preloader.preloadedImages.add(img.src);
  preloader.markCardReady(propertyId);
}

// Global exports
window.PropertyImagePreloader = PropertyImagePreloader;
window.handleImageLoad = handleImageLoad;

/**
 * Simple, Fast Page Cache System
 * Only saves state when leaving page, restores exactly what was active
 */

class PageCache {
  constructor() {
    this.cacheKey = 'property-page-cache';
    this.isFromCache = false;
    this.cacheData = null;

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.detectCacheNavigation();
  }

  setupEventListeners() {
    // Save state when leaving page
    window.addEventListener('beforeunload', () => {
      this.saveCurrentState();
    });

    // Also save on visibility change (mobile browsers)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.saveCurrentState();
      }
    });

    // Handle hard refresh
    window.addEventListener('load', () => {
      this.handleHardRefresh();
    });

    // Listen for property navigation events
    document.addEventListener('propertyNavigation', () => {
      // Save current state when navigating to a property page
      this.saveCurrentState();
    });
  }

  detectCacheNavigation() {
    // Check if we're returning from a cached state
    const cachedData = this.getCachedData();

    if (cachedData) {
      // Only restore cache if we're coming back from a property page
      const referrer = document.referrer;
      const isBackFromProperty =
        referrer &&
        (referrer.includes('/properties/') ||
          referrer.includes('/ag-') ||
          /\/[^\/]+\/$/.test(referrer)); // Matches URLs ending with a slash (property pages)

      if (isBackFromProperty) {
        this.isFromCache = true;
        this.cacheData = cachedData;
        this.updateGlobalCacheState();

        // Wait for properties to be loaded before restoring state
        this.waitForPropertiesAndRestore();
      } else {
        // Clear cache if not coming from a property page
        this.clearCache();
      }
    }
  }

  waitForPropertiesAndRestore() {
    const propertiesGrid = document.getElementById('properties-grid');
    const hasProperties = propertiesGrid && propertiesGrid.children.length > 0;

    if (hasProperties) {
      // Properties are loaded, restore state
      setTimeout(() => {
        this.restorePageState();
      }, 100);
    } else {
      // Properties not loaded yet, wait and retry
      setTimeout(() => {
        this.waitForPropertiesAndRestore();
      }, 200);
    }
  }

  handleHardRefresh() {
    // Clear cache on any page refresh (F5, Ctrl+R, Ctrl+Shift+R, etc.)
    const navigation = performance.getEntriesByType('navigation')[0];
    const isRefresh =
      navigation &&
      (navigation.type === 'reload' ||
        performance.navigation.type === performance.navigation.TYPE_RELOAD);

    if (isRefresh) {
      this.clearCache();
    }
  }

  saveCurrentState() {
    const searchInput = document.getElementById('property-search');
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    if (!searchInput) return;

    // Simply store the exact values of all three inputs
    const state = {
      timestamp: Date.now(),
      searchQuery: searchInput.value,
      stateFilter: stateFilter?.value || '',
      statusFilter: statusFilter?.value || '',
      scrollPosition: window.pageYOffset || document.documentElement.scrollTop,
    };

    this.setCachedData(state);
  }

  restorePageState() {
    if (!this.cacheData) return;

    // Restore scroll position first
    this.restoreScrollPosition(this.cacheData.scrollPosition);

    // Restore all three inputs with their exact values
    this.restoreSearchState();
    this.restoreFilterStates();

    // Clear cache after a delay to allow animations to check the cache state
    setTimeout(() => {
      this.clearCache();
    }, 100);
  }

  restoreSearchState() {
    const searchInput = document.getElementById('property-search');
    if (!searchInput) return;

    // Set search value exactly as it was
    searchInput.value = this.cacheData.searchQuery || '';

    // Trigger search event if there was a value
    if (this.cacheData.searchQuery) {
      setTimeout(() => {
        const event = new Event('input', { bubbles: true });
        searchInput.dispatchEvent(event);
      }, 50);
    }
  }

  restoreFilterStates() {
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    // Restore state filter
    if (stateFilter) {
      stateFilter.value = this.cacheData.stateFilter || '';

      // Trigger change event if there was a value
      if (this.cacheData.stateFilter) {
        setTimeout(() => {
          const event = new Event('change', { bubbles: true });
          stateFilter.dispatchEvent(event);
        }, 50);
      }
    }

    // Restore status filter
    if (statusFilter) {
      statusFilter.value = this.cacheData.statusFilter || '';

      // Trigger change event if there was a value
      if (this.cacheData.statusFilter) {
        setTimeout(() => {
          const event = new Event('change', { bubbles: true });
          statusFilter.dispatchEvent(event);
        }, 50);
      }
    }
  }

  restoreScrollPosition(scrollPosition) {
    if (scrollPosition) {
      requestAnimationFrame(() => {
        window.scrollTo({
          top: scrollPosition,
          behavior: 'instant',
        });
      });
    }
  }

  getCachedData() {
    try {
      const cached = sessionStorage.getItem(this.cacheKey);
      if (!cached) return null;

      const data = JSON.parse(cached);

      // Check if cache is not too old (30 minutes)
      const maxAge = 30 * 60 * 1000;
      if (Date.now() - data.timestamp > maxAge) {
        this.clearCache();
        return null;
      }

      return data;
    } catch (error) {
      console.warn('Failed to read cache:', error);
      this.clearCache();
      return null;
    }
  }

  setCachedData(data) {
    try {
      sessionStorage.setItem(this.cacheKey, JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save cache:', error);
    }
  }

  clearCache() {
    try {
      sessionStorage.removeItem(this.cacheKey);
      this.cacheData = null;
      this.isFromCache = false;
      this.updateGlobalCacheState();
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  // Public methods
  isCacheActive() {
    return this.isFromCache;
  }

  updateGlobalCacheState() {
    window.IS_FROM_CACHE = this.isFromCache;
  }

  markPropertyNavigation() {
    // Call this when navigating to a property page to clear cache
    // (This method is available for manual cache clearing if needed)
    this.clearCache();
  }
}

// Initialize cache manager
const pageCache = new PageCache();

// Make it globally available
window.pageCache = pageCache;

// Expose cache status for other scripts
pageCache.updateGlobalCacheState();

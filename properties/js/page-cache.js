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
    console.log('🚀 Initializing page cache');
    this.setupEventListeners();
    this.detectCacheNavigation();
  }

  setupEventListeners() {
    console.log('📝 Setting up cache event listeners');

    // Save state when leaving page
    window.addEventListener('beforeunload', () => {
      console.log('📤 Page unloading - saving state');
      this.saveCurrentState();
    });

    // Also save on visibility change (mobile browsers)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        console.log('📤 Page hidden - saving state');
        this.saveCurrentState();
      }
    });

    // Handle hard refresh
    window.addEventListener('load', () => {
      this.handleHardRefresh();
    });
  }

  detectCacheNavigation() {
    // Check if we're returning from a cached state
    const cachedData = this.getCachedData();
    console.log('🔍 Checking for cached data:', cachedData ? 'Found' : 'None');

    if (cachedData) {
      this.isFromCache = true;
      this.cacheData = cachedData;
      console.log('🔄 Cache hit - will restore state');

      // Wait for properties to be loaded before restoring state
      this.waitForPropertiesAndRestore();
    } else {
      console.log('🆕 No cache - fresh page load');
    }
  }

  waitForPropertiesAndRestore() {
    const propertiesGrid = document.getElementById('properties-grid');
    const hasProperties = propertiesGrid && propertiesGrid.children.length > 0;

    console.log(
      `🔍 Checking properties: ${hasProperties ? 'Loaded' : 'Not loaded'}`
    );

    if (hasProperties) {
      // Properties are loaded, restore state
      console.log('✅ Properties loaded, restoring state');
      setTimeout(() => {
        this.restorePageState();
      }, 100);
    } else {
      // Properties not loaded yet, wait and retry
      console.log('⏳ Properties not loaded yet, retrying...');
      setTimeout(() => {
        this.waitForPropertiesAndRestore();
      }, 200);
    }
  }

  handleHardRefresh() {
    // Only clear cache on actual hard refresh (Ctrl+Shift+R or similar)
    const navigation = performance.getEntriesByType('navigation')[0];
    const isHardRefresh =
      navigation &&
      (navigation.type === 'reload' ||
        performance.navigation.type === performance.navigation.TYPE_RELOAD);

    if (isHardRefresh) {
      this.clearCache();
      console.log('🔄 Hard refresh detected, cache cleared');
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
    console.log('💾 Saved state to cache:', state);
  }

  restorePageState() {
    if (!this.cacheData) return;

    console.log('🔄 Restoring page state from cache');

    // Restore scroll position first
    this.restoreScrollPosition(this.cacheData.scrollPosition);

    // Restore all three inputs with their exact values
    this.restoreSearchState();
    this.restoreFilterStates();

    // Clear cache immediately after restoration
    this.clearCache();
    console.log('🔄 Cache cleared after restoration');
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
      console.log('🔄 Page cache cleared');
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  // Public methods
  isCacheActive() {
    return this.isFromCache;
  }

  markPropertyNavigation() {
    // Call this when navigating to a property page
    this.clearCache();
  }
}

// Initialize cache manager
const pageCache = new PageCache();

// Make it globally available
window.pageCache = pageCache;

// Expose cache status for other scripts
window.IS_FROM_CACHE = pageCache.isCacheActive();

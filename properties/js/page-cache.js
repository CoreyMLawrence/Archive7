// Properties Page Cache Manager
// Simple and reliable caching for search state and scroll position
class PageCache {
  constructor() {
    this.cacheKey = 'properties-page-cache';
    this.isFromCache = false;
    this.cacheData = null;
    this.scrollTimeout = null;

    this.init();
  }

  init() {
    // Check if we're coming from cache (back/forward navigation)
    this.detectCacheNavigation();

    // Set up event listeners
    this.setupEventListeners();

    // Clear cache on hard refresh
    this.handleHardRefresh();
  }

  detectCacheNavigation() {
    // Check navigation type
    const navigation = performance.getEntriesByType('navigation')[0];
    const isBackForward = navigation && navigation.type === 'back_forward';

    // Check if we have cached data
    const cachedData = this.getCachedData();

    this.isFromCache = isBackForward && cachedData !== null;

    if (this.isFromCache) {
      this.cacheData = cachedData;
      console.log('🔄 Page loaded from cache, will restore state');
    } else {
      console.log('🆕 Fresh page load');
    }
  }

  handleHardRefresh() {
    // Clear cache on hard refresh (Ctrl+Shift+R or similar)
    const isHardRefresh =
      performance.navigation.type === performance.navigation.TYPE_RELOAD ||
      performance.getEntriesByType('navigation')[0]?.type === 'reload';

    if (isHardRefresh) {
      this.clearCache();
      console.log('🔄 Hard refresh detected, cache cleared');
    }
  }

  setupEventListeners() {
    // Save state before page unload
    window.addEventListener('beforeunload', () => {
      this.saveCurrentState();
    });

    // Handle visibility change (page hidden/visible)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.saveCurrentState();
      }
    });

    // Save scroll position periodically
    window.addEventListener('scroll', () => {
      if (this.scrollTimeout) clearTimeout(this.scrollTimeout);
      this.scrollTimeout = setTimeout(() => {
        this.saveScrollPosition();
      }, 100);
    });

    // Listen for properties loaded to restore state
    document.addEventListener('propertiesLoaded', () => {
      if (this.isFromCache && this.cacheData) {
        // Delay restoration to ensure all components are ready
        setTimeout(() => {
          this.restorePageState();
        }, 100);
      }
    });

    // Clear cache when navigating to a property (clicking a card)
    document.addEventListener('propertyNavigation', () => {
      this.clearCache();
      console.log('🔄 Navigating to property, cache cleared');
    });
  }

  saveCurrentState() {
    const searchInput = document.getElementById('property-search');
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    if (!searchInput) return;

    // Get proximity search state if available
    let proximityState = null;
    if (window.proximityIntegration) {
      const proximityStats = window.proximityIntegration.getProximityStats();
      if (proximityStats.isProximityMode) {
        // Get the cached coordinates for the query
        const cachedCoords =
          window.proximityIntegration.proximitySearch.geocodingCache.get(
            proximityStats.lastQuery.toLowerCase()
          );

        proximityState = {
          isProximityMode: true,
          lastQuery: proximityStats.lastQuery,
          resultCount: proximityStats.resultCount,
          coordinates: cachedCoords, // Save the actual coordinates that were used
        };
      }
    }

    const state = {
      timestamp: Date.now(),
      scrollPosition: window.pageYOffset || document.documentElement.scrollTop,
      search: {
        query: searchInput.value || '',
        state: stateFilter ? stateFilter.value : '',
        status: statusFilter ? statusFilter.value : '',
      },
      proximity: proximityState,
    };

    this.setCachedData(state);
    console.log(
      '💾 Page state saved to cache',
      proximityState ? '(with proximity state)' : ''
    );
  }

  saveScrollPosition() {
    const cachedData = this.getCachedData();
    if (cachedData) {
      cachedData.scrollPosition =
        window.pageYOffset || document.documentElement.scrollTop;
      this.setCachedData(cachedData);
    }
  }

  restorePageState() {
    if (!this.cacheData) return;

    console.log('🔄 Restoring page state from cache');

    // Capture scroll position before clearing cache
    const scrollPosition = this.cacheData.scrollPosition;

    // Restore scroll position FIRST - before any search state restoration
    this.restoreScrollPosition(scrollPosition);

    // Ensure properties are loaded before restoring search state
    const propertiesGrid = document.getElementById('properties-grid');
    if (propertiesGrid && propertiesGrid.children.length > 0) {
      // Properties are loaded, restore search state
      this.restoreSearchState();
    } else {
      // Properties not loaded yet, wait and retry
      setTimeout(() => {
        this.restorePageState();
      }, 200);
      return;
    }

    // Clear cache after restoration
    this.clearCache();
    console.log('🔄 Cache cleared after restoration');
  }

  restoreSearchState() {
    const searchInput = document.getElementById('property-search');
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    if (!searchInput || !this.cacheData || !this.cacheData.search) return;

    // Capture search data before any async operations
    const searchData = {
      query: this.cacheData.search.query || '',
      state: this.cacheData.search.state || '',
      status: this.cacheData.search.status || '',
    };

    // Capture proximity data before any async operations
    const proximityData = this.cacheData.proximity || null;

    // Check if we need to restore proximity search
    const hasProximityState = proximityData && proximityData.isProximityMode;

    if (hasProximityState && window.proximityIntegration) {
      console.log('🔄 Restoring proximity search state');

      // Restore the search input value
      searchInput.value = searchData.query;

      // Restore proximity search state
      setTimeout(() => {
        window.proximityIntegration.restoreProximityState(proximityData);
      }, 100);

      return;
    }

    // Determine which to restore based on priority (search takes precedence)
    const hasSearchQuery = searchData.query && searchData.query.trim();
    const hasFilters =
      (searchData.state && searchData.state.trim()) ||
      (searchData.status && searchData.status.trim());

    if (hasSearchQuery) {
      // Restore search query first
      searchInput.value = searchData.query;

      // Trigger search event to activate search and clear filters
      setTimeout(() => {
        const event = new Event('input', { bubbles: true });
        searchInput.dispatchEvent(event);
      }, 50);
    } else if (hasFilters) {
      // Restore filters only if no search query
      // First clear any existing values to ensure proper detection
      if (stateFilter) stateFilter.value = '';
      if (statusFilter) statusFilter.value = '';

      // Then set the new values
      if (stateFilter && searchData.state) {
        stateFilter.value = searchData.state;
      }

      if (statusFilter && searchData.status) {
        statusFilter.value = searchData.status;
      }

      // Trigger filter events
      setTimeout(() => {
        if (stateFilter && searchData.state) {
          const event = new Event('change', { bubbles: true });
          stateFilter.dispatchEvent(event);
        }

        if (statusFilter && searchData.status) {
          const event = new Event('change', { bubbles: true });
          statusFilter.dispatchEvent(event);
        }
      }, 50);
    }
  }

  restoreScrollPosition(scrollPosition) {
    if (scrollPosition) {
      // Use requestAnimationFrame to ensure DOM is ready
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

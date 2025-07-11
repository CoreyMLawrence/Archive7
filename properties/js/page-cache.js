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
    if (propertiesGrid && propertiesGrid.children.length > 0) {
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

    const searchQuery = searchInput.value.trim();
    const stateValue = stateFilter?.value || '';
    const statusValue = statusFilter?.value || '';

    // Check if filters are visually active (have active class)
    const stateDropdown = stateFilter?.closest('.filter-dropdown');
    const statusDropdown = statusFilter?.closest('.filter-dropdown');
    const stateIsActive = stateDropdown?.classList.contains('active');
    const statusIsActive = statusDropdown?.classList.contains('active');

    // Determine what's currently active
    let active = null;
    let searchData = null;
    let filterData = null;
    let filterType = null;

    if (searchQuery) {
      // Search is active
      active = 'search';
      searchData = searchQuery;
    } else if (
      (stateValue && stateIsActive) ||
      (statusValue && statusIsActive)
    ) {
      // Filter is active (check both value and visual state)
      active = 'filter';
      if (stateValue && stateIsActive) {
        filterData = stateValue;
        filterType = 'state';
      } else if (statusValue && statusIsActive) {
        filterData = statusValue;
        filterType = 'status';
      }
    }

    // Only save if something is active
    if (active) {
      const state = {
        timestamp: Date.now(),
        active,
        searchQuery: searchData,
        filterState: filterData,
        filterType: filterType || null,
        scrollPosition:
          window.pageYOffset || document.documentElement.scrollTop,
      };

      this.setCachedData(state);
      console.log(`💾 Saved ${active} state to cache:`, state);
    } else {
      console.log('💾 No active state to save');
    }
  }

  restorePageState() {
    if (!this.cacheData) return;

    console.log('🔄 Restoring page state from cache');

    // Restore scroll position first
    this.restoreScrollPosition(this.cacheData.scrollPosition);

    // Restore the active state
    if (this.cacheData.active === 'search') {
      this.restoreSearchState();
    } else if (this.cacheData.active === 'filter') {
      this.restoreFilterState();
    }

    // Clear cache immediately after restoration
    this.clearCache();
    console.log('🔄 Cache cleared after restoration');
  }

  restoreSearchState() {
    const searchInput = document.getElementById('property-search');
    if (!searchInput || !this.cacheData.searchQuery) return;

    // Set search value
    searchInput.value = this.cacheData.searchQuery;

    // Trigger search event
    setTimeout(() => {
      const event = new Event('input', { bubbles: true });
      searchInput.dispatchEvent(event);
    }, 50);
  }

  restoreFilterState() {
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    if (!this.cacheData.filterState || !this.cacheData.filterType) return;

    console.log(
      `🔄 Restoring filter: ${this.cacheData.filterType} = ${this.cacheData.filterState}`
    );

    // Clear search input first
    const searchInput = document.getElementById('property-search');
    if (searchInput) {
      searchInput.value = '';
    }

    // Set filter value
    const targetFilter =
      this.cacheData.filterType === 'state' ? stateFilter : statusFilter;
    if (targetFilter) {
      targetFilter.value = this.cacheData.filterState;

      // Update dropdown active state
      const filterDropdown = targetFilter.closest('.filter-dropdown');
      if (filterDropdown) {
        filterDropdown.classList.add('active');
      }

      // Trigger filter event with proper delay to ensure DOM is ready
      setTimeout(() => {
        const event = new Event('change', { bubbles: true });
        targetFilter.dispatchEvent(event);

        // Ensure the property search system processes the filter
        if (window.propertySearch) {
          window.propertySearch.handleFilter(
            this.cacheData.filterType,
            this.cacheData.filterState
          );
        }
      }, 100);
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

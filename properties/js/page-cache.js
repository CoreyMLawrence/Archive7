// Properties Page Cache Manager
// Handles complete page state caching for fast back navigation
class PageCache {
  constructor() {
    this.cacheKey = 'properties-page-cache';
    this.isFromCache = false;
    this.cacheData = null;
    this.scrollTimeout = null;
    this.searchTimeout = null;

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
      console.log('Page loaded from cache, will restore state');

      // Disable animations globally
      this.disableAnimations();
    } else {
      console.log('Fresh page load, animations enabled');
    }
  }

  handleHardRefresh() {
    // Clear cache on hard refresh (Ctrl+Shift+R or similar)
    const isHardRefresh =
      performance.navigation.type === performance.navigation.TYPE_RELOAD ||
      performance.getEntriesByType('navigation')[0]?.type === 'reload';

    if (isHardRefresh) {
      this.clearCache();
      console.log('Hard refresh detected, cache cleared');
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

    // Listen for search changes
    document.addEventListener('searchStateChanged', (e) => {
      if (this.searchTimeout) clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.saveSearchState(e.detail);
      }, 200);
    });

    // Listen for properties loaded to restore state
    document.addEventListener('propertiesLoaded', () => {
      if (this.isFromCache && this.cacheData) {
        // Delay restoration to allow DOM to settle
        setTimeout(() => {
          this.restorePageState();
        }, 50);
      }
    });

    // Clear cache when navigating to a property (clicking a card)
    document.addEventListener('propertyNavigation', () => {
      this.clearCache();
      console.log('Navigating to property, cache cleared');
    });
  }

  disableAnimations() {
    // Set global flag to disable GSAP animations
    window.DISABLE_ANIMATIONS = true;

    // Add CSS class to disable transitions
    document.documentElement.classList.add('no-animations');

    // Override GSAP functions if already loaded
    if (window.gsap) {
      // Store original GSAP functions for whitelisted animations
      if (!window.ORIGINAL_GSAP) {
        window.ORIGINAL_GSAP = {
          to: window.gsap.to,
          from: window.gsap.from,
          fromTo: window.gsap.fromTo,
          set: window.gsap.set,
          timeline: window.gsap.timeline,
        };
      }

      const originalGsap = window.ORIGINAL_GSAP;

      // Create selective GSAP override that allows copy button animations
      window.gsap = {
        ...window.gsap,
        to: (target, vars) => {
          // Allow copy button animations
          if (this.isWhitelistedAnimation(target, vars)) {
            return originalGsap.to(target, vars);
          }
          return { kill: () => {} };
        },
        from: (target, vars) => {
          if (this.isWhitelistedAnimation(target, vars)) {
            return originalGsap.from(target, vars);
          }
          return { kill: () => {} };
        },
        fromTo: (target, from, to) => {
          if (
            this.isWhitelistedAnimation(target, from) ||
            this.isWhitelistedAnimation(target, to)
          ) {
            return originalGsap.fromTo(target, from, to);
          }
          return { kill: () => {} };
        },
        set: (target, vars) => {
          if (this.isWhitelistedAnimation(target, vars)) {
            return originalGsap.set(target, vars);
          }
          return { kill: () => {} };
        },
        timeline: () => ({
          to: (target, vars) => {
            if (this.isWhitelistedAnimation(target, vars)) {
              const tl = originalGsap.timeline();
              return tl.to(target, vars);
            }
            return { kill: () => {} };
          },
          from: (target, vars) => {
            if (this.isWhitelistedAnimation(target, vars)) {
              const tl = originalGsap.timeline();
              return tl.from(target, vars);
            }
            return { kill: () => {} };
          },
          fromTo: (target, from, to) => {
            if (
              this.isWhitelistedAnimation(target, from) ||
              this.isWhitelistedAnimation(target, to)
            ) {
              const tl = originalGsap.timeline();
              return tl.fromTo(target, from, to);
            }
            return { kill: () => {} };
          },
          set: (target, vars) => {
            if (this.isWhitelistedAnimation(target, vars)) {
              const tl = originalGsap.timeline();
              return tl.set(target, vars);
            }
            return { kill: () => {} };
          },
          kill: () => {},
        }),
      };
    }
  }

  isWhitelistedAnimation(target, vars) {
    // Convert target to array if it's not already
    const targets = Array.isArray(target) ? target : [target];

    // Check if any target is a copy button or its children
    for (const t of targets) {
      if (typeof t === 'string') {
        // Check if selector matches copy button elements
        if (t.includes('.copy-link-btn') || t.includes('copy-link-btn')) {
          return true;
        }
      } else if (t && t.nodeType === 1) {
        // Check if element is copy button or inside copy button
        if (
          t.classList?.contains('copy-link-btn') ||
          t.closest?.('.copy-link-btn') ||
          t.querySelector?.('.copy-link-btn')
        ) {
          return true;
        }
      } else if (t && typeof t === 'object' && t.length) {
        // Handle jQuery-like objects or NodeLists
        for (let i = 0; i < t.length; i++) {
          const element = t[i];
          if (
            (element && element.classList?.contains('copy-link-btn')) ||
            element?.closest?.('.copy-link-btn')
          ) {
            return true;
          }
        }
      }
    }

    return false;
  }

  enableAnimations() {
    // Remove global flag
    window.DISABLE_ANIMATIONS = false;

    // Remove CSS class
    document.documentElement.classList.remove('no-animations');

    // Restore original GSAP functions
    if (window.ORIGINAL_GSAP) {
      window.gsap = {
        ...window.gsap,
        ...window.ORIGINAL_GSAP,
      };
    }
  }

  saveCurrentState() {
    const searchInput = document.getElementById('property-search');
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');
    const propertiesGrid = document.getElementById('properties-grid');

    if (!searchInput || !propertiesGrid) return;

    const state = {
      timestamp: Date.now(),
      scrollPosition: window.pageYOffset || document.documentElement.scrollTop,
      search: {
        query: searchInput.value || '',
        isActive: searchInput.value.trim().length > 0,
        state: stateFilter ? stateFilter.value : '',
        status: statusFilter ? statusFilter.value : '',
      },
      visibility: this.getCardVisibilityState(),
      highlighting: this.getHighlightingState(),
      resultsCount: this.getResultsCountState(),
      noResults: !!document.querySelector('#properties-grid .no-results'),
    };

    this.setCachedData(state);
    console.log('Page state saved to cache');
  }

  saveScrollPosition() {
    const cachedData = this.getCachedData();
    if (cachedData) {
      cachedData.scrollPosition =
        window.pageYOffset || document.documentElement.scrollTop;
      this.setCachedData(cachedData);
    }
  }

  saveSearchState(searchData) {
    const cachedData = this.getCachedData();
    if (cachedData) {
      cachedData.search = searchData;
      cachedData.timestamp = Date.now();
      this.setCachedData(cachedData);
    }
  }

  saveSearch(filterState) {
    // Save search and filter state to cache
    const cachedData = this.getCachedData();
    if (cachedData) {
      cachedData.search = {
        query: filterState.search || '',
        isActive:
          (filterState.search && filterState.search.trim().length > 0) || false,
        state: filterState.state || '',
        status: filterState.status || '',
      };
      cachedData.timestamp = Date.now();
      this.setCachedData(cachedData);
    }
  }

  getCardVisibilityState() {
    const cards = document.querySelectorAll('.property-card');
    const visibilityState = {};

    cards.forEach((card) => {
      const id = card.dataset.propertyId;
      if (id) {
        visibilityState[id] = {
          hidden: card.classList.contains('hidden'),
          highlighted: card.classList.contains('highlighted'),
        };
      }
    });

    return visibilityState;
  }

  getHighlightingState() {
    const highlightedElements = {};
    const cards = document.querySelectorAll('.property-card');

    cards.forEach((card) => {
      const id = card.dataset.propertyId;
      if (id) {
        const titleElement = card.querySelector('.property-card-title');
        const addressElement = card.querySelector('.property-card-address');

        highlightedElements[id] = {
          title: {
            html: titleElement ? titleElement.innerHTML : '',
            original: titleElement ? titleElement.dataset.originalText : '',
          },
          address: {
            html: addressElement ? addressElement.innerHTML : '',
            original: addressElement ? addressElement.dataset.originalText : '',
          },
        };
      }
    });

    return highlightedElements;
  }

  getResultsCountState() {
    const resultsCount = document.getElementById('search-results-count');
    return {
      visible: resultsCount
        ? resultsCount.classList.contains('visible')
        : false,
      text: resultsCount ? resultsCount.textContent : '',
    };
  }

  restorePageState() {
    if (!this.cacheData) return;

    console.log('Restoring page state from cache');

    // Restore search input
    this.restoreSearchInput();

    // Restore card visibility and highlighting
    this.restoreCardStates();

    // Restore results count
    this.restoreResultsCount();

    // Restore no results state
    this.restoreNoResultsState();

    // Restore scroll position (after a brief delay)
    setTimeout(() => {
      this.restoreScrollPosition();
    }, 100);

    // Update search component state if it exists
    this.updateSearchComponentState();
  }

  restoreSearchInput() {
    const searchInput = document.getElementById('property-search');
    const searchClear = document.getElementById('search-clear');
    const stateFilter = document.getElementById('state-filter');
    const statusFilter = document.getElementById('status-filter');

    if (searchInput && this.cacheData.search) {
      searchInput.value = this.cacheData.search.query || '';
      const searchBox = searchInput.closest('.search-box');

      if (searchBox) {
        if (this.cacheData.search.isActive) {
          searchBox.classList.add('active');
        } else {
          searchBox.classList.remove('active');
        }
      }

      // Show/hide clear button
      if (searchClear) {
        if (this.cacheData.search.isActive) {
          searchClear.style.display = 'flex';
          searchClear.classList.add('visible');
        } else {
          searchClear.style.display = 'none';
          searchClear.classList.remove('visible');
        }
      }

      // Restore filter states
      if (stateFilter && this.cacheData.search.state) {
        stateFilter.value = this.cacheData.search.state;
        const stateDropdown = stateFilter.closest('.filter-dropdown');
        if (stateDropdown) stateDropdown.classList.add('active');
      } else if (stateFilter) {
        const stateDropdown = stateFilter.closest('.filter-dropdown');
        if (stateDropdown) stateDropdown.classList.remove('active');
      }

      if (statusFilter && this.cacheData.search.status) {
        statusFilter.value = this.cacheData.search.status;
        const statusDropdown = statusFilter.closest('.filter-dropdown');
        if (statusDropdown) statusDropdown.classList.add('active');
      } else if (statusFilter) {
        const statusDropdown = statusFilter.closest('.filter-dropdown');
        if (statusDropdown) statusDropdown.classList.remove('active');
      }
    }
  }

  restoreCardStates() {
    if (!this.cacheData.visibility || !this.cacheData.highlighting) return;

    const cards = document.querySelectorAll('.property-card');

    cards.forEach((card) => {
      const id = card.dataset.propertyId;
      if (!id) return;

      // Restore visibility
      const visibilityState = this.cacheData.visibility[id];
      if (visibilityState) {
        if (visibilityState.hidden) {
          card.classList.add('hidden');
        } else {
          card.classList.remove('hidden');
        }

        if (visibilityState.highlighted) {
          card.classList.add('highlighted');
        } else {
          card.classList.remove('highlighted');
        }
      }

      // Restore highlighting
      const highlightState = this.cacheData.highlighting[id];
      if (highlightState) {
        const titleElement = card.querySelector('.property-card-title');
        const addressElement = card.querySelector('.property-card-address');

        if (titleElement) {
          if (highlightState.title.original) {
            titleElement.dataset.originalText = highlightState.title.original;
          }
          titleElement.innerHTML = highlightState.title.html;
        }

        if (addressElement) {
          if (highlightState.address.original) {
            addressElement.dataset.originalText =
              highlightState.address.original;
          }
          addressElement.innerHTML = highlightState.address.html;
        }
      }
    });
  }

  restoreResultsCount() {
    const resultsCount = document.getElementById('search-results-count');

    if (resultsCount && this.cacheData.resultsCount) {
      resultsCount.textContent = this.cacheData.resultsCount.text;

      if (this.cacheData.resultsCount.visible) {
        resultsCount.classList.add('visible');
      } else {
        resultsCount.classList.remove('visible');
      }
    }
  }

  restoreNoResultsState() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    let noResultsEl = grid.querySelector('.no-results');

    if (this.cacheData.noResults && !noResultsEl) {
      // Recreate no results element
      noResultsEl = document.createElement('div');
      noResultsEl.className = 'no-results';
      noResultsEl.innerHTML = `
        <h3>No properties found</h3>
        <p>Try adjusting your search terms or browse all our available properties.</p>
      `;
      grid.appendChild(noResultsEl);
    } else if (!this.cacheData.noResults && noResultsEl) {
      // Remove no results element
      noResultsEl.remove();
    }
  }

  restoreScrollPosition() {
    if (this.cacheData.scrollPosition) {
      window.scrollTo({
        top: this.cacheData.scrollPosition,
        behavior: 'instant',
      });
    }
  }

  updateSearchComponentState() {
    // Update the search component's internal state if it exists
    if (window.propertySearch && this.cacheData.search) {
      window.propertySearch.isSearchActive = this.cacheData.search.isActive;

      // Restore filter states
      if (this.cacheData.search.state || this.cacheData.search.status) {
        window.propertySearch.activeFilters.state =
          this.cacheData.search.state || '';
        window.propertySearch.activeFilters.status =
          this.cacheData.search.status || '';
      }

      // Don't trigger a new search, just update the filtered properties
      if (this.cacheData.search.isActive) {
        // The cards are already filtered by the restored state
        // Just need to sync the search component
        const visibleCards = document.querySelectorAll(
          '.property-card:not(.hidden)'
        );
        console.log(
          `Restored search with ${visibleCards.length} visible properties`
        );
      }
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
      console.log('Page cache cleared');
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

  updateSearchStateCache(searchData) {
    // Call this when search state changes
    this.saveSearchState(searchData);
  }
}

// Initialize cache manager
const pageCache = new PageCache();

// Make it globally available
window.pageCache = pageCache;

// Expose cache status for other scripts
window.IS_FROM_CACHE = pageCache.isCacheActive();

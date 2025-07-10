// Proximity Search Integration
// Integrates proximity-based search with the existing PropertySearch class

class ProximityIntegration {
  constructor(propertySearch) {
    this.propertySearch = propertySearch;
    this.proximitySearch = new ProximitySearch();
    this.isProximityMode = false;
    this.lastProximityQuery = '';
    this.lastProximityResults = [];

    this.init();
  }

  init() {
    // Restore geocoding cache from sessionStorage
    this.proximitySearch.restoreCache();

    // Wait for properties to be loaded before setting up integration
    if (this.propertySearch.properties.length > 0) {
      this.setupIntegration();
    } else {
      // Listen for properties loaded event
      document.addEventListener('propertiesLoaded', () => {
        this.setupIntegration();
      });
    }
  }

  setupIntegration() {
    // Override the original performSearch method to include proximity logic
    this.originalPerformSearch = this.propertySearch.performSearch.bind(
      this.propertySearch
    );
    this.propertySearch.performSearch = this.enhancedPerformSearch.bind(this);

    // Override updateResults to show distance information
    this.originalUpdateResults = this.propertySearch.updateResults.bind(
      this.propertySearch
    );
    this.propertySearch.updateResults = this.enhancedUpdateResults.bind(this);
  }

  async enhancedPerformSearch(query, token) {
    // Drop stale searches - this prevents race conditions
    if (token !== this.propertySearch.searchToken) return;

    const trimmedQuery = query.trim();

    // Show/hide clear button
    this.propertySearch.toggleClearButton(trimmedQuery.length > 0);

    // Handle empty search
    if (trimmedQuery.length === 0) {
      this.isProximityMode = false;
      this.lastProximityQuery = '';
      this.lastProximityResults = [];

      this.propertySearch.isSearchActive = false;
      const searchBox = this.propertySearch.searchInput.closest('.search-box');
      if (searchBox) {
        searchBox.classList.remove('active');
      }

      this.propertySearch.applyAllFilters();
      return;
    }

    // Mark search as active
    this.propertySearch.isSearchActive = true;
    const searchBox = this.propertySearch.searchInput.closest('.search-box');
    if (searchBox && !searchBox.classList.contains('active')) {
      searchBox.classList.add('active');
    }

    // Check if this appears to be a location query
    if (this.proximitySearch.isLocationQuery(trimmedQuery)) {
      try {
        // Check if we have cached coordinates for this query
        const cachedCoords = this.proximitySearch.geocodingCache.get(
          trimmedQuery.toLowerCase()
        );

        if (cachedCoords) {
          // Use cached coordinates for immediate filtering
          const proximityResults =
            await this.proximitySearch.filterByProximityWithCoords(
              this.propertySearch.properties,
              cachedCoords,
              50 // 50 mile radius
            );

          if (
            proximityResults.length > 0 &&
            proximityResults.length < this.propertySearch.properties.length
          ) {
            this.isProximityMode = true;
            this.lastProximityQuery = trimmedQuery;
            this.lastProximityResults = proximityResults;
            this.propertySearch.filteredProperties = proximityResults;
            this.propertySearch.updateResults();
            this.updateProximityResultsCount(
              proximityResults.length,
              trimmedQuery
            );
            return;
          }
        } else {
          // Try proximity search with geocoding
          const proximityResults = await this.proximitySearch.filterByProximity(
            this.propertySearch.properties,
            trimmedQuery,
            50 // 50 mile radius
          );

          // If we got meaningful proximity results, use them
          if (
            proximityResults.length > 0 &&
            proximityResults.length < this.propertySearch.properties.length
          ) {
            this.isProximityMode = true;
            this.lastProximityQuery = trimmedQuery;
            this.lastProximityResults = proximityResults;
            this.propertySearch.filteredProperties = proximityResults;
            this.propertySearch.updateResults();
            this.updateProximityResultsCount(
              proximityResults.length,
              trimmedQuery
            );
            return;
          }
        }
      } catch (error) {
        console.warn(
          'Proximity search failed, falling back to text search:',
          error
        );
      }
    }

    // Fall back to original text-based search
    this.isProximityMode = false;
    this.lastProximityQuery = '';
    this.lastProximityResults = [];

    // Apply text-based search using original logic
    this.propertySearch.applyAllFilters();
  }

  enhancedUpdateResults() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    const query = (this.propertySearch.searchInput?.value || '').trim();
    const visibleIDs = new Set(
      this.propertySearch.filteredProperties.map((p) => String(p.id))
    );
    const cards = grid.querySelectorAll('.property-card');
    const willShow = [];
    let anythingShown = false;

    cards.forEach((card) => {
      const cardId = String(card.dataset.propertyId);
      const property = this.propertySearch.filteredProperties.find(
        (p) => String(p.id) === cardId
      );

      if (visibleIDs.has(cardId)) {
        willShow.push(card);
        anythingShown = true;
        card.style.display = 'block';

        // Add distance information if in proximity mode
        if (
          this.isProximityMode &&
          property &&
          property.distanceMiles !== undefined
        ) {
          this.addDistanceInfo(card, property);
        } else {
          this.removeDistanceInfo(card);
        }

        // Apply highlighting for text searches
        if (!this.isProximityMode && query) {
          this.propertySearch.highlightMatches(card, property, query);
        } else {
          this.propertySearch.clearAllHighlighting();
        }
      } else {
        card.style.display = 'none';
      }
    });

    this.propertySearch.toggleNoResults(!anythingShown && query);
    this.propertySearch.animateResults(willShow);
  }

  addDistanceInfo(card, property) {
    // Remove any existing distance info
    this.removeDistanceInfo(card);

    if (
      property.distanceMiles === undefined ||
      property.distanceMiles === Infinity
    ) {
      return;
    }

    // Create distance badge
    const distanceBadge = document.createElement('div');
    distanceBadge.className = 'proximity-distance-badge';
    distanceBadge.textContent = this.proximitySearch.formatDistance(
      property.distanceMiles
    );

    // Add to card - try to find a good spot for it
    const cardHeader =
      card.querySelector('.property-card-header') ||
      card.querySelector('.property-card-title')?.parentElement ||
      card.querySelector('.property-card-content') ||
      card;

    cardHeader.appendChild(distanceBadge);

    // Add CSS if it doesn't exist
    this.ensureDistanceStyles();
  }

  removeDistanceInfo(card) {
    const existingBadge = card.querySelector('.proximity-distance-badge');
    if (existingBadge) {
      existingBadge.remove();
    }
  }

  ensureDistanceStyles() {
    if (document.getElementById('proximity-distance-styles')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'proximity-distance-styles';
    style.textContent = `
      .proximity-distance-badge {
        display: inline-block;
        background: #007bff;
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.75rem;
        font-weight: 500;
        margin-left: 8px;
        vertical-align: middle;
      }
      
      .property-card-header {
        position: relative;
      }
      
      .proximity-distance-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0, 123, 255, 0.9);
        backdrop-filter: blur(4px);
        border: 1px solid rgba(255, 255, 255, 0.2);
      }
    `;

    document.head.appendChild(style);
  }

  updateProximityResultsCount(count, query) {
    if (!this.propertySearch.resultsCount) return;

    const total = this.propertySearch.properties.length;
    const text = `Found ${count} of ${total} properties within 50 miles of "${query}"`;

    this.propertySearch.resultsCount.textContent = text;
    this.propertySearch.resultsCount.classList.add('visible');
  }

  // Method to manually set Google Maps API key
  setGoogleMapsApiKey(apiKey) {
    this.proximitySearch.setApiKey(apiKey);
  }

  // Method to set search radius
  setSearchRadius(radiusMiles) {
    this.proximitySearch.setDefaultRadius(radiusMiles);
  }

  // Method to get proximity search statistics
  getProximityStats() {
    return {
      isProximityMode: this.isProximityMode,
      lastQuery: this.lastProximityQuery,
      resultCount: this.lastProximityResults.length,
      cacheStats: this.proximitySearch.getCacheStats(),
      geocodingCacheSize: this.proximitySearch.geocodingCache
        ? this.proximitySearch.geocodingCache.size
        : 0,
    };
  }

  // Method to restore proximity results immediately from cache
  async restoreProximityResults(query) {
    if (!query || !this.proximitySearch.isLocationQuery(query)) {
      return false;
    }

    try {
      // Check if we have cached coordinates
      const cachedCoords = this.proximitySearch.geocodingCache.get(
        query.toLowerCase()
      );

      if (cachedCoords) {
        const proximityResults =
          await this.proximitySearch.filterByProximityWithCoords(
            this.propertySearch.properties,
            cachedCoords,
            50 // 50 mile radius
          );

        if (
          proximityResults.length > 0 &&
          proximityResults.length < this.propertySearch.properties.length
        ) {
          this.isProximityMode = true;
          this.lastProximityQuery = query;
          this.lastProximityResults = proximityResults;
          this.propertySearch.filteredProperties = proximityResults;
          this.propertySearch.updateResults();
          this.updateProximityResultsCount(proximityResults.length, query);
          console.log(
            `Restored proximity results for "${query}": ${proximityResults.length} properties`
          );
          return true;
        }
      }
    } catch (error) {
      console.warn('Failed to restore proximity results:', error);
    }

    return false;
  }

  // Method to handle complete proximity state restoration
  async restoreProximityState(proximityData) {
    if (
      !proximityData ||
      !proximityData.isProximityMode ||
      !proximityData.lastQuery
    ) {
      return false;
    }

    // Restore the geocoding cache if provided
    if (
      proximityData.geocodingCache &&
      proximityData.geocodingCache.length > 0
    ) {
      const geocodingCache = new Map(proximityData.geocodingCache);
      this.proximitySearch.geocodingCache = geocodingCache;
      console.log(`Restored ${geocodingCache.size} geocoding cache entries`);
    }

    // Set the proximity mode flags
    this.isProximityMode = true;
    this.lastProximityQuery = proximityData.lastQuery;

    // Try to restore the results immediately
    return await this.restoreProximityResults(proximityData.lastQuery);
  }
}

// Auto-initialize when PropertySearch is available
document.addEventListener('DOMContentLoaded', () => {
  // Wait for PropertySearch to be available
  const initProximity = () => {
    if (window.propertySearch) {
      window.proximityIntegration = new ProximityIntegration(
        window.propertySearch
      );
      console.log('Proximity search integration initialized');
    } else {
      // Retry in a short interval
      setTimeout(initProximity, 100);
    }
  };

  initProximity();
});

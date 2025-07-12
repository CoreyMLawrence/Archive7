// Proximity Search Integration
// Integrates proximity-based search with the existing PropertySearch class
//
// ===== MULTI-API GEOCODING CONFIGURATION =====
//
// Available APIs (in priority order):
// 1. Nominatim (OpenStreetMap) - FREE - Default primary
// 2. Google Maps - PAID - High quality, requires API key
// 3. Mapbox - PAID - Good quality, reasonable pricing
// 4. HERE Technologies - PAID - Enterprise-focused
// 5. Bing Maps - PAID - Microsoft ecosystem
// 6. Geoapify - FREE TIER - Backup option
//
// Quick Setup Examples:
//
// // Set Google Maps as primary (requires API key)
// window.proximityIntegration.setApiKey('google', 'YOUR_GOOGLE_API_KEY');
// window.proximityIntegration.setPrimaryApi('google');
//
// // Enable multiple APIs for fallback
// window.proximityIntegration.setApiKey('mapbox', 'YOUR_MAPBOX_API_KEY');
// window.proximityIntegration.setApiEnabled('mapbox', true);
//
// // Check current configuration
// console.log(window.proximityIntegration.getApiStatus());
//
// // Get available APIs
// console.log(window.proximityIntegration.getAvailableApis());

class ProximityIntegration {
  constructor(propertySearch) {
    this.propertySearch = propertySearch;
    this.proximitySearch = new ProximitySearch();
    this.isProximityMode = false;
    this.lastProximityQuery = '';
    this.lastProximityResults = [];

    // Improved debouncing for better responsiveness
    this.proximityDebounceTimeout = null;
    this.lastProximityAttempt = 0;
    this.searchInputUpdateTimeout = null;
    this.searchInputUpdateDebounce = null;

    // New: Track search execution to prevent interference
    this.currentSearchToken = 0;
    this.pendingSearchToken = null;
    this.lastSearchQuery = '';
    this.searchExecutionTimeout = null;

    // New: User typing detection
    this.userTypingTimeout = null;
    this.isUserTyping = false;
    this.lastUserInput = '';
    this.typingDebounceDelay = 800; // Reduced from 1.2 seconds to 0.8 seconds for better responsiveness

    // New: Proximity search spinner
    this.proximitySpinner = null;
    this.isProximitySearching = false;

    // New: Improved debouncing settings
    this.debounceSettings = {
      searchDelay: 400, // Wait 400ms after user stops typing
      proximityDelay: 800, // Wait 800ms before trying proximity
      minQueryLength: 2, // Minimum characters to trigger search
      maxProximityAttempts: 3, // Max proximity attempts per query
    };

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

    // Log integration setup
    console.log('🔧 Proximity integration setup complete');
    console.log('⚙️ Current debounce settings:', this.debounceSettings);
  }

  async enhancedPerformSearch(query, token) {
    // Drop stale searches - this prevents race conditions
    if (token !== this.propertySearch.searchToken) return;

    const trimmedQuery = query.trim();
    const currentToken = ++this.currentSearchToken;

    // Detect user typing to prevent premature search input updates
    this.detectUserTyping(trimmedQuery);

    // Cancel any pending search input updates since user is still typing
    this.cancelPendingUpdates();

    // Show/hide clear button
    this.propertySearch.toggleClearButton(trimmedQuery.length > 0);

    // Handle empty search immediately
    if (trimmedQuery.length === 0) {
      this.reset();
      this.propertySearch.setProximityMode(false);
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

    // Store the current query for comparison
    this.lastSearchQuery = trimmedQuery;

    // Always perform text search first (immediate)
    this.performTextSearch(trimmedQuery, currentToken);

    // Determine if we should try proximity search
    const shouldTryProximity = this.shouldTryProximitySearch(
      trimmedQuery,
      true
    );

    if (shouldTryProximity) {
      // Check if text search found no results - show spinner in this case
      const textSearchResults = this.propertySearch.filteredProperties;
      if (textSearchResults.length === 0) {
        this.showProximitySpinner();
      }

      // Schedule proximity search with improved debouncing
      this.scheduleProximitySearch(trimmedQuery, currentToken);
    } else {
      console.log(`✅ Text search only for "${trimmedQuery}"`);
      this.propertySearch.setProximityMode(false);
      this.propertySearch.updateResults();
    }
  }

  /**
   * Cancel any pending search input updates
   */
  cancelPendingUpdates() {
    if (this.searchInputUpdateTimeout) {
      clearTimeout(this.searchInputUpdateTimeout);
      this.searchInputUpdateTimeout = null;
    }
    if (this.searchInputUpdateDebounce) {
      clearTimeout(this.searchInputUpdateDebounce);
      this.searchInputUpdateDebounce = null;
    }
    if (this.proximityDebounceTimeout) {
      clearTimeout(this.proximityDebounceTimeout);
      this.proximityDebounceTimeout = null;
    }
    if (this.searchExecutionTimeout) {
      clearTimeout(this.searchExecutionTimeout);
      this.searchExecutionTimeout = null;
    }
    if (this.userTypingTimeout) {
      clearTimeout(this.userTypingTimeout);
      this.userTypingTimeout = null;
    }
  }

  /**
   * Detect user typing and prevent premature search input updates
   * @param {string} currentInput - Current search input value
   */
  detectUserTyping(currentInput) {
    // Clear existing typing timeout
    if (this.userTypingTimeout) {
      clearTimeout(this.userTypingTimeout);
    }

    // Mark as user typing
    this.isUserTyping = true;
    this.lastUserInput = currentInput;

    // Set timeout to mark user as finished typing
    this.userTypingTimeout = setTimeout(() => {
      this.isUserTyping = false;
      console.log('⏸️ User finished typing, safe to update search input');
    }, this.typingDebounceDelay);
  }

  /**
   * Check if it's safe to update the search input (user has finished typing)
   * @returns {boolean} - True if safe to update search input
   */
  isSafeToUpdateSearchInput() {
    return !this.isUserTyping;
  }

  /**
   * Perform text search immediately
   * @param {string} query - Search query
   * @param {number} token - Search token
   */
  performTextSearch(query, token) {
    // Drop stale searches
    if (token !== this.currentSearchToken) return;

    console.log(`🔍 Performing text search for "${query}"`);

    // Reset proximity mode for text search
    this.isProximityMode = false;
    this.lastProximityQuery = '';
    this.lastProximityResults = [];

    // Apply text-based search using original logic
    this.propertySearch.applyAllFilters();

    const textSearchResults = this.propertySearch.filteredProperties;
    console.log(`✅ Text search found ${textSearchResults.length} results`);

    // Update results immediately
    this.propertySearch.setProximityMode(false);
    this.propertySearch.updateResults();
  }

  /**
   * Schedule proximity search with improved debouncing
   * @param {string} query - Search query
   * @param {number} token - Search token
   */
  scheduleProximitySearch(query, token) {
    // Clear any existing proximity timeout
    if (this.proximityDebounceTimeout) {
      clearTimeout(this.proximityDebounceTimeout);
    }

    // Schedule proximity search with shorter delay
    this.proximityDebounceTimeout = setTimeout(async () => {
      // Check if this search is still relevant
      if (token !== this.currentSearchToken || query !== this.lastSearchQuery) {
        console.log(`⏭️ Skipping stale proximity search for "${query}"`);
        return;
      }

      console.log(`📍 Starting proximity search for "${query}"`);
      this.lastProximityAttempt = Date.now();

      // Get current text search results
      const textSearchResults = this.propertySearch.filteredProperties;
      const hasTextResults = textSearchResults.length > 0;

      // Perform proximity search
      await this.performProximitySearch(query, textSearchResults);
    }, this.debounceSettings.proximityDelay);
  }

  /**
   * Perform proximity search with the given query and text results
   * @param {string} query - Search query
   * @param {Array} textSearchResults - Results from text search
   */
  async performProximitySearch(query, textSearchResults) {
    try {
      // Update user typing detection with current query
      this.detectUserTyping(query);

      const normalizedQuery = query.toLowerCase().trim();
      const mockCoordinates = this.proximitySearch.getMockCoordinates();

      // First, check if we have mock coordinates for this query
      let coordinates = null;
      let foundLocation = null;

      // Check exact match first
      if (mockCoordinates[normalizedQuery]) {
        coordinates = mockCoordinates[normalizedQuery];
        foundLocation = normalizedQuery;
        console.log(`📍 Using mock coordinates for "${query}"`);
      } else {
        // Check for fuzzy match with mock coordinates
        const fuzzyMatch = this.proximitySearch.findStrictFuzzyMatch(
          normalizedQuery,
          mockCoordinates
        );
        if (fuzzyMatch) {
          // Find the key that matches this coordinate
          for (const [key, coords] of Object.entries(mockCoordinates)) {
            if (
              coords.lat === fuzzyMatch.lat &&
              coords.lng === fuzzyMatch.lng
            ) {
              coordinates = fuzzyMatch;
              foundLocation = key;
              console.log(
                `📍 Using strict fuzzy mock coordinates for "${query}" -> "${key}"`
              );
              break;
            }
          }
        }
      }

      // If we found mock coordinates, use them immediately
      if (coordinates && foundLocation) {
        const proximityResults =
          await this.proximitySearch.filterByProximityWithCoords(
            this.propertySearch.properties,
            coordinates,
            50 // 50 mile radius
          );

        console.log(
          `📍 Mock proximity search found ${proximityResults.length} results`
        );

        // NEW: Check if proximity search found no results - if so, don't run any logic
        if (proximityResults.length === 0) {
          console.log(
            `📍 Mock proximity search found no results for "${query}" - skipping all logic`
          );
          this.hideProximitySpinner();
          return;
        }

        // Update search input with the proper location name after user stops typing
        const formattedLocation = this.formatLocationName(foundLocation);
        this.debouncedUpdateSearchInput(formattedLocation);

        // Decide whether to use proximity results
        const shouldUseProximity = this.shouldUseProximityResults(
          proximityResults,
          textSearchResults,
          query
        );

        if (shouldUseProximity) {
          console.log(`✅ Using mock proximity search results for "${query}"`);
          this.isProximityMode = true;
          this.lastProximityQuery = foundLocation; // Use the found location name
          this.lastProximityResults = proximityResults;

          this.propertySearch.setProximityResults(proximityResults);
          this.propertySearch.setProximityMode(true, foundLocation);
          this.updateProximityResultsCount(
            proximityResults.length,
            foundLocation
          );
        } else {
          console.log(`✅ Sticking with text search results for "${query}"`);
          this.isProximityMode = false;
          this.lastProximityQuery = '';
          this.lastProximityResults = [];
          this.propertySearch.setProximityMode(false);
          this.propertySearch.updateResults();
        }

        // Hide spinner after proximity search completes
        this.hideProximitySpinner();
        return;
      }

      // If no mock coordinates found, try API geocoding
      console.log(
        `📍 No mock coordinates found for "${query}", trying API geocoding`
      );

      // Check if we have cached coordinates for this query
      const cachedCoords =
        this.proximitySearch.geocodingCache.get(normalizedQuery);

      let proximityResults = [];
      let apiLocation = null;

      if (cachedCoords) {
        console.log(`📍 Using cached API coordinates for "${query}"`);
        coordinates = cachedCoords;
        apiLocation = query; // Keep original query for now
      } else {
        console.log(`📍 Geocoding "${query}" with API`);
        // Try API geocoding
        coordinates = await this.proximitySearch.geocodeAddress(query);

        if (coordinates) {
          // Get the formatted location name from the API response
          apiLocation = await this.getFormattedLocationFromCoords(
            coordinates,
            query
          );
          console.log(
            `📍 API geocoding successful: "${query}" -> "${apiLocation}"`
          );
        }
      }

      if (coordinates) {
        proximityResults =
          await this.proximitySearch.filterByProximityWithCoords(
            this.propertySearch.properties,
            coordinates,
            50 // 50 mile radius
          );

        console.log(
          `📍 API proximity search found ${proximityResults.length} results`
        );

        // NEW: Check if proximity search found no results - if so, don't run any logic
        if (proximityResults.length === 0) {
          console.log(
            `📍 API proximity search found no results for "${query}" - skipping all logic`
          );
          this.hideProximitySpinner();
          return;
        }

        // Update search input with the API-provided location name after user stops typing
        if (apiLocation && apiLocation !== query) {
          this.debouncedUpdateSearchInput(apiLocation);
        }

        // Decide whether to use proximity results
        const shouldUseProximity = this.shouldUseProximityResults(
          proximityResults,
          textSearchResults,
          query
        );

        if (shouldUseProximity) {
          console.log(`✅ Using API proximity search results for "${query}"`);
          this.isProximityMode = true;
          this.lastProximityQuery = apiLocation || query;
          this.lastProximityResults = proximityResults;

          this.propertySearch.setProximityResults(proximityResults);
          this.propertySearch.setProximityMode(true, apiLocation || query);
          this.updateProximityResultsCount(
            proximityResults.length,
            apiLocation || query
          );
        } else {
          console.log(`✅ Sticking with text search results for "${query}"`);
          this.isProximityMode = false;
          this.lastProximityQuery = '';
          this.lastProximityResults = [];
          this.propertySearch.setProximityMode(false);
          this.propertySearch.updateResults();
        }
      } else {
        console.log(`📍 API geocoding failed for "${query}"`);
        // Ensure we're in text search mode
        this.isProximityMode = false;
        this.lastProximityQuery = '';
        this.lastProximityResults = [];
        this.propertySearch.setProximityMode(false);
        this.propertySearch.updateResults();
      }

      // Hide spinner after proximity search completes
      this.hideProximitySpinner();
    } catch (error) {
      console.warn(
        'Proximity search failed, keeping text search results:',
        error
      );
      // Ensure we're in text search mode on error
      this.isProximityMode = false;
      this.lastProximityQuery = '';
      this.lastProximityResults = [];
      this.propertySearch.setProximityMode(false);
      this.propertySearch.updateResults();

      // Hide spinner on error
      this.hideProximitySpinner();
    }
  }

  /**
   * Determine if we should try proximity search
   * @param {string} query - Search query
   * @param {boolean} hasTextResults - Whether text search found results
   * @returns {boolean} - Whether to try proximity search
   */
  shouldTryProximitySearch(query, hasTextResults) {
    const normalizedQuery = query.toLowerCase().trim();

    // Minimum query length check
    if (normalizedQuery.length < this.debounceSettings.minQueryLength) {
      return false;
    }

    // NEW: Check for state names - never use proximity search for full state names
    const stateNames = [
      'alabama',
      'alaska',
      'arizona',
      'arkansas',
      'california',
      'colorado',
      'connecticut',
      'delaware',
      'florida',
      'georgia',
      'hawaii',
      'idaho',
      'illinois',
      'indiana',
      'iowa',
      'kansas',
      'kentucky',
      'louisiana',
      'maine',
      'maryland',
      'massachusetts',
      'michigan',
      'minnesota',
      'mississippi',
      'missouri',
      'montana',
      'nebraska',
      'nevada',
      'new hampshire',
      'new jersey',
      'new mexico',
      'new york',
      'north carolina',
      'north dakota',
      'ohio',
      'oklahoma',
      'oregon',
      'pennsylvania',
      'rhode island',
      'south carolina',
      'south dakota',
      'tennessee',
      'texas',
      'utah',
      'vermont',
      'virginia',
      'washington',
      'west virginia',
      'wisconsin',
      'wyoming',
    ];

    if (stateNames.includes(normalizedQuery)) {
      console.log(
        `📍 No proximity trigger: State name "${normalizedQuery}" - text search only`
      );
      return false;
    }

    // Check for known locations first (always try proximity for these)
    const mockCoordinates = this.proximitySearch.getMockCoordinates();
    if (mockCoordinates[normalizedQuery]) {
      console.log(`📍 Proximity trigger: Known location "${normalizedQuery}"`);
      return true;
    }

    // Check for fuzzy matches with known locations
    const fuzzyMatch = this.proximitySearch.findStrictFuzzyMatch(
      normalizedQuery,
      mockCoordinates
    );
    if (fuzzyMatch) {
      console.log(
        `📍 Proximity trigger: Strict fuzzy match for "${normalizedQuery}"`
      );
      return true;
    }

    // If text search found results, be more conservative
    if (hasTextResults) {
      // Don't try proximity for short queries when text search works
      if (normalizedQuery.length < 4) {
        console.log(
          `📍 No proximity trigger: Short query "${normalizedQuery}" with text results`
        );
        return false;
      }

      // Try proximity for longer queries even if text search has results
      if (normalizedQuery.length >= 5) {
        console.log(
          `📍 Proximity trigger: Long query "${normalizedQuery}" (${normalizedQuery.length} chars)`
        );
        return true;
      }

      // Don't try proximity for state abbreviations when text search works
      if (normalizedQuery.length === 2 && /^[A-Z]{2}$/i.test(query)) {
        console.log(
          `📍 No proximity trigger: State abbreviation "${normalizedQuery}" with text results`
        );
        return false;
      }

      return false;
    }

    // If text search found no results, be more aggressive
    console.log(
      `📍 Proximity trigger: No text results for "${normalizedQuery}"`
    );

    // Try if query is 3+ characters
    if (normalizedQuery.length >= 3) {
      return true;
    }

    // Try if it's a state abbreviation (2 letters)
    if (normalizedQuery.length === 2 && /^[A-Z]{2}$/i.test(query)) {
      return true;
    }

    // Try if it contains location keywords
    const locationKeywords = [
      'city',
      'town',
      'county',
      'state',
      'street',
      'ave',
      'avenue',
      'blvd',
      'boulevard',
      'rd',
      'road',
      'dr',
      'drive',
      'ln',
      'lane',
      'near',
      'in',
      'around',
    ];

    if (locationKeywords.some((keyword) => normalizedQuery.includes(keyword))) {
      return true;
    }

    // Try for any reasonable query when no text results
    if (normalizedQuery.length >= 2) {
      return true;
    }

    return false;
  }

  /**
   * Determine if proximity results should be used over text results
   * @param {Array} proximityResults - Results from proximity search
   * @param {Array} textResults - Results from text search
   * @param {string} query - Original search query
   * @returns {boolean} - Whether to use proximity results
   */
  shouldUseProximityResults(proximityResults, textResults, query) {
    // If text search found no results, use proximity if it found some
    if (textResults.length === 0 && proximityResults.length > 0) {
      console.log(
        `✅ Use proximity: Text search had no results, proximity found ${proximityResults.length}`
      );
      return true;
    }

    // If text search found results, be very conservative about switching to proximity
    if (textResults.length > 0) {
      // Only switch if proximity found significantly fewer results (more specific)
      if (
        proximityResults.length > 0 &&
        proximityResults.length < textResults.length * 0.5
      ) {
        // More conservative threshold
        console.log(
          `✅ Use proximity: Proximity found ${proximityResults.length} vs text ${textResults.length} (much more specific)`
        );
        return true;
      }

      // Only switch for known locations (but not if proximity found 0 results)
      const normalizedQuery = query.toLowerCase().trim();
      const mockCoordinates = this.proximitySearch.getMockCoordinates();
      if (mockCoordinates[normalizedQuery] && proximityResults.length > 0) {
        console.log(`✅ Use proximity: Known location "${normalizedQuery}"`);
        return true;
      }

      // If it's a known location but proximity found 0 results, stick with text search
      if (mockCoordinates[normalizedQuery] && proximityResults.length === 0) {
        console.log(
          `✅ Stick with text: Known location "${normalizedQuery}" but proximity found 0 results`
        );
        return false;
      }

      // For state abbreviations, ALWAYS prefer text search
      if (normalizedQuery.length === 2 && /^[A-Z]{2}$/i.test(query)) {
        console.log(
          `✅ Stick with text: State abbreviation "${normalizedQuery}" - text search is always better for states`
        );
        return false;
      }

      // Otherwise, stick with text search for better highlighting and relevance
      console.log(
        `✅ Stick with text: Proximity not significantly better than ${textResults.length} text results`
      );
      return false;
    }

    // If no text results, use proximity if it found some
    if (proximityResults.length > 0) {
      console.log(
        `✅ Use proximity: No text results, proximity found ${proximityResults.length}`
      );
      return true;
    }

    return false;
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

        // Apply highlighting - now works in both modes
        if (query) {
          // In proximity mode, still highlight exact matches for better UX
          if (this.isProximityMode) {
            this.highlightProximityMatches(card, property, query);
          } else {
            this.propertySearch.highlightMatches(card, property, query);
          }
        } else {
          // Clear highlighting if no query
          this.propertySearch.clearAllHighlighting();
        }
      } else {
        card.style.display = 'none';
      }
    });

    // Use delayed toggle for no results when proximity search is running
    if (this.isProximitySearching) {
      this.toggleNoResultsWithDelay(!anythingShown && query, 2000);
    } else {
      this.propertySearch.toggleNoResults(!anythingShown && query);
    }

    this.propertySearch.animateResults(willShow);
  }

  /**
   * Highlight matches in proximity mode - more conservative than text search
   * @param {HTMLElement} card - Property card element
   * @param {Object} property - Property data
   * @param {string} query - Search query
   */
  highlightProximityMatches(card, property, query) {
    const queryTerms = this.propertySearch
      .normalizeString(query)
      .split(/\s+/)
      .filter((term) => term.length >= 3); // Only highlight terms 3+ chars

    if (queryTerms.length === 0) return;

    const titleElement = card.querySelector('.property-card-title');
    const addressElement = card.querySelector('.property-card-address');

    // Only highlight if we have exact or very close matches
    const shouldHighlight = this.hasExactMatches(property, queryTerms);

    if (shouldHighlight) {
      if (titleElement) {
        // Store original text if not already stored
        if (!titleElement.dataset.originalText) {
          titleElement.dataset.originalText = titleElement.innerHTML;
        }
        titleElement.innerHTML = this.propertySearch.highlightText(
          property.name || '',
          queryTerms
        );
      }

      if (addressElement) {
        // Store original text if not already stored
        if (!addressElement.dataset.originalText) {
          addressElement.dataset.originalText = addressElement.innerHTML;
        }
        addressElement.innerHTML = this.propertySearch.highlightText(
          property.address || '',
          queryTerms
        );
      }

      card.classList.add('highlighted');
    } else {
      // Clear highlighting if no good matches
      card.classList.remove('highlighted');
      if (titleElement && titleElement.dataset.originalText) {
        titleElement.innerHTML = titleElement.dataset.originalText;
      }
      if (addressElement && addressElement.dataset.originalText) {
        addressElement.innerHTML = addressElement.dataset.originalText;
      }
    }
  }

  /**
   * Check if property has exact matches for highlighting in proximity mode
   * @param {Object} property - Property data
   * @param {Array} queryTerms - Search terms
   * @returns {boolean} - Whether to highlight
   */
  hasExactMatches(property, queryTerms) {
    const searchableText = this.propertySearch.getSearchableText(property);

    return queryTerms.some((term) => {
      // Check for exact word matches (case insensitive)
      const words = searchableText.split(/\s+/);
      return words.some(
        (word) =>
          word.toLowerCase() === term.toLowerCase() ||
          word.toLowerCase().startsWith(term.toLowerCase())
      );
    });
  }

  addDistanceInfo(card, property) {
    // Remove any existing distance info
    this.removeDistanceInfo(card);

    if (
      property.distanceMiles === undefined ||
      property.distanceMiles === Infinity
    ) {
      console.log(
        `⚠️ Skipping distance badge - invalid distance: ${property.distanceMiles}`
      );
      return;
    }

    console.log(
      `📍 Adding distance badge for property ${property.id}: ${property.distanceMiles} miles`
    );

    // Create distance badge
    const distanceBadge = document.createElement('div');
    distanceBadge.className = 'proximity-distance-badge';
    distanceBadge.textContent = this.proximitySearch.formatDistance(
      property.distanceMiles
    );

    // Tooltip: use city from lastProximityQuery if available
    let cityTooltip = 'From city center';
    if (this.lastProximityQuery) {
      // Try to extract city name from the last proximity query
      let cityName = this.lastProximityQuery;
      // Use the same formatting as formatLocationName, but just get the city part
      if (cityName.includes(',')) {
        cityName = cityName.split(',')[0];
      }
      cityName = this.formatLocationName(cityName);
      // Remove state if present
      if (cityName.includes(',')) {
        cityName = cityName.split(',')[0];
      }
      cityTooltip = `From ${cityName} city center`;
      console.log(
        `📍 Setting tooltip: "${cityTooltip}" for query: "${this.lastProximityQuery}"`
      );
    } else {
      console.log(`⚠️ No lastProximityQuery available, using default tooltip`);
    }

    // Add tooltip functionality
    this.setupTooltip(distanceBadge, cityTooltip);

    // Add to card - try to find a good spot for it
    const cardHeader =
      card.querySelector('.property-card-header') ||
      card.querySelector('.property-card-title')?.parentElement ||
      card.querySelector('.property-card-content') ||
      card;

    if (cardHeader) {
      cardHeader.appendChild(distanceBadge);
      console.log(`✅ Distance badge added to property ${property.id}`);
    } else {
      console.warn(
        `⚠️ Could not find suitable location for distance badge on property ${property.id}`
      );
    }

    // Add CSS if it doesn't exist
    // this.ensureDistanceStyles(); // Removed as per edit hint
  }

  /**
   * Setup tooltip for an element
   * @param {HTMLElement} element - Element to add tooltip to
   * @param {string} text - Tooltip text
   */
  setupTooltip(element, text) {
    // Disable tooltips on mobile devices
    if (this.isMobileDevice()) {
      console.log('📱 Skipping tooltip setup - mobile device detected');
      return;
    }

    console.log(`🔧 Setting up tooltip for "${text}"`);

    let tooltip = null;
    let tooltipArrow = null;
    let hideTimeout = null;

    const showTooltip = (e) => {
      console.log(`🖱️ Showing tooltip: "${text}"`);

      // Clear any existing hide timeout
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }

      // Remove existing tooltip
      if (tooltip) {
        tooltip.remove();
        tooltip = null;
      }
      if (tooltipArrow) {
        tooltipArrow.remove();
        tooltipArrow = null;
      }

      // Create tooltip
      tooltip = document.createElement('div');
      tooltip.className = 'proximity-tooltip';
      tooltip.textContent = text;
      document.body.appendChild(tooltip);

      // Create arrow
      tooltipArrow = document.createElement('div');
      tooltipArrow.className = 'proximity-tooltip-arrow';
      document.body.appendChild(tooltipArrow);

      // Position tooltip
      const rect = element.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();

      // Position above the badge
      const left = rect.left + rect.width / 2 - tooltipRect.width / 2;
      const top = rect.top - tooltipRect.height - 8; // 8px gap

      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;

      // Position arrow
      tooltipArrow.style.left = `${rect.left + rect.width / 2 - 5}px`;
      tooltipArrow.style.top = `${rect.top - 5}px`;

      // Show with animation
      setTimeout(() => {
        tooltip.classList.add('visible');
        tooltipArrow.classList.add('visible');
        console.log(`✅ Tooltip visible: "${text}"`);
      }, 10);

      // Auto-hide after 3 seconds
      hideTimeout = setTimeout(() => {
        hideTooltip();
      }, 3000);
    };

    const hideTooltip = () => {
      console.log(`🖱️ Hiding tooltip: "${text}"`);

      // Clear hide timeout
      if (hideTimeout) {
        clearTimeout(hideTimeout);
        hideTimeout = null;
      }

      if (tooltip) {
        tooltip.classList.remove('visible');
        tooltipArrow.classList.remove('visible');
        setTimeout(() => {
          if (tooltip) tooltip.remove();
          if (tooltipArrow) tooltipArrow.remove();
          tooltip = null;
          tooltipArrow = null;
        }, 200);
      }
    };

    // Remove any existing event listeners
    element.removeEventListener('mouseenter', showTooltip);
    element.removeEventListener('mouseleave', hideTooltip);

    // Add event listeners
    element.addEventListener('mouseenter', showTooltip);
    element.addEventListener('mouseleave', hideTooltip);

    console.log(`✅ Tooltip setup complete for "${text}"`);
  }

  /**
   * Check if the device is mobile
   * @returns {boolean} - True if mobile device
   */
  isMobileDevice() {
    return (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) || window.innerWidth <= 768
    );
  }

  removeDistanceInfo(card) {
    const existingBadge = card.querySelector('.proximity-distance-badge');
    if (existingBadge) {
      existingBadge.remove();
    }
  }

  updateProximityResultsCount(count, query) {
    if (!this.propertySearch.resultsCount) return;

    const total = this.propertySearch.properties.length;
    let text = '';

    if (count === 0) {
      text = `No properties found within 50 miles of "${query}"`;
    } else if (count === total) {
      text = `All ${total} properties are within 50 miles of "${query}"`;
    } else {
      text = `Found ${count} of ${total} properties within 50 miles of "${query}"`;
    }

    this.propertySearch.resultsCount.textContent = text;
    this.propertySearch.resultsCount.classList.add('visible');
  }

  // ===== MULTI-API CONFIGURATION METHODS =====

  /**
   * Set the primary geocoding API
   * @param {string} apiName - Name of the API ('nominatim', 'google', 'mapbox', 'here', 'bing', 'geoapify')
   */
  setPrimaryApi(apiName) {
    return this.proximitySearch.setPrimaryApi(apiName);
  }

  /**
   * Enable or disable a specific API
   * @param {string} apiName - Name of the API
   * @param {boolean} enabled - Whether to enable the API
   */
  setApiEnabled(apiName, enabled) {
    this.proximitySearch.setApiEnabled(apiName, enabled);
  }

  /**
   * Set API key for a specific service
   * @param {string} apiName - Name of the API
   * @param {string} apiKey - API key
   */
  setApiKey(apiName, apiKey) {
    this.proximitySearch.setApiKey(apiName, apiKey);
  }

  /**
   * Get current API configuration and status
   * @returns {Object} - API configuration and status
   */
  getApiStatus() {
    return this.proximitySearch.getApiStatus();
  }

  /**
   * Get list of available APIs
   * @returns {Array} - Array of available APIs
   */
  getAvailableApis() {
    return this.proximitySearch.getAvailableApis();
  }

  /**
   * Configure debounce settings for better responsiveness
   * @param {Object} settings - Debounce settings
   */
  configureDebounce(settings) {
    if (settings.searchDelay !== undefined) {
      this.debounceSettings.searchDelay = settings.searchDelay;
    }
    if (settings.proximityDelay !== undefined) {
      this.debounceSettings.proximityDelay = settings.proximityDelay;
    }
    if (settings.minQueryLength !== undefined) {
      this.debounceSettings.minQueryLength = settings.minQueryLength;
    }
    if (settings.maxProximityAttempts !== undefined) {
      this.debounceSettings.maxProximityAttempts =
        settings.maxProximityAttempts;
    }
    if (settings.typingDebounceDelay !== undefined) {
      this.typingDebounceDelay = settings.typingDebounceDelay;
    }

    console.log('⚙️ Debounce settings updated:', this.debounceSettings);
    console.log('⏸️ Typing debounce delay:', this.typingDebounceDelay);
  }

  // Legacy method for backward compatibility
  setGoogleMapsApiKey(apiKey) {
    this.proximitySearch.setApiKey('google', apiKey);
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
      currentSearchToken: this.currentSearchToken,
      lastSearchQuery: this.lastSearchQuery,
      debounceSettings: this.debounceSettings,
      pendingUpdates: {
        proximityDebounceTimeout: !!this.proximityDebounceTimeout,
        searchInputUpdateTimeout: !!this.searchInputUpdateTimeout,
        searchInputUpdateDebounce: !!this.searchInputUpdateDebounce,
        searchExecutionTimeout: !!this.searchExecutionTimeout,
        userTypingTimeout: !!this.userTypingTimeout,
      },
      userTyping: {
        isUserTyping: this.isUserTyping,
        lastUserInput: this.lastUserInput,
        typingDebounceDelay: this.typingDebounceDelay,
      },
      searchInputState: this.getSearchInputState(),
      tooltipDebug: {
        cssLoaded: this.isTooltipCSSLoaded(),
        isMobile: this.isMobileDevice(),
        lastProximityQuery: this.lastProximityQuery,
      },
      spinnerState: {
        isProximitySearching: this.isProximitySearching,
        spinnerExists: !!this.proximitySpinner,
        spinnerInDOM: this.proximitySpinner
          ? !!this.proximitySpinner.parentNode
          : false,
      },
    };
  }

  // Method to restore proximity results immediately from cache
  async restoreProximityResults(query, coordinates = null) {
    try {
      let coordsToUse = coordinates;

      // If no coordinates provided, try to get from cache
      if (!coordsToUse) {
        coordsToUse = this.proximitySearch.geocodingCache.get(
          query.toLowerCase()
        );
      }

      if (coordsToUse) {
        console.log(`🔄 Using coordinates for "${query}"`);
        const proximityResults =
          await this.proximitySearch.filterByProximityWithCoords(
            this.propertySearch.properties,
            coordsToUse,
            50 // 50 mile radius
          );

        if (
          proximityResults.length > 0 &&
          proximityResults.length < this.propertySearch.properties.length
        ) {
          this.isProximityMode = true;
          this.lastProximityQuery = query;
          this.lastProximityResults = proximityResults;

          // Use the new method to set proximity results
          this.propertySearch.setProximityResults(proximityResults);
          this.propertySearch.setProximityMode(true, query);
          this.updateProximityResultsCount(proximityResults.length, query);
          console.log(
            `✅ Restored proximity results for "${query}": ${proximityResults.length} properties`
          );
          return true;
        } else {
          console.log(
            `⚠️ Cached proximity results not meaningful for "${query}"`
          );
          return false;
        }
      } else {
        console.log(`⚠️ No coordinates available for "${query}"`);
        return false;
      }
    } catch (error) {
      console.warn('Failed to restore proximity results:', error);
      return false;
    }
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

    console.log(
      `🔄 Restoring proximity state for "${proximityData.lastQuery}"`
    );

    // Restore the geocoding cache if provided
    if (
      proximityData.geocodingCache &&
      proximityData.geocodingCache.length > 0
    ) {
      const geocodingCache = new Map(proximityData.geocodingCache);
      this.proximitySearch.geocodingCache = geocodingCache;
      console.log(`🔄 Restored ${geocodingCache.size} geocoding cache entries`);
    }

    // Set the proximity mode flags
    this.isProximityMode = true;
    this.lastProximityQuery = proximityData.lastQuery;

    // Try to restore the results immediately using saved coordinates
    const success = await this.restoreProximityResults(
      proximityData.lastQuery,
      proximityData.coordinates
    );

    if (success) {
      console.log(`✅ Successfully restored proximity search state`);

      // Update the search input with the formatted location for cache restoration
      this.updateSearchInputWithLocation(proximityData.lastQuery);
    } else {
      console.log(
        `⚠️ Proximity state restoration failed, falling back to text search`
      );
      // If restoration fails, clear proximity mode and let text search handle it
      this.isProximityMode = false;
      this.lastProximityQuery = '';
      this.lastProximityResults = [];
      this.propertySearch.setProximityMode(false);
    }

    return success;
  }

  /**
   * Clean up proximity search state and timeouts
   */
  cleanup() {
    this.cancelPendingUpdates();
    this.lastProximityAttempt = 0;
    this.currentSearchToken = 0;
    this.pendingSearchToken = null;
    this.lastSearchQuery = '';
    this.isUserTyping = false;
    this.lastUserInput = '';
    this.hideProximitySpinner();
  }

  /**
   * Reset proximity search state
   */
  reset() {
    this.isProximityMode = false;
    this.lastProximityQuery = '';
    this.lastProximityResults = [];
    this.lastSearchQuery = '';
    this.isUserTyping = false;
    this.lastUserInput = '';
    this.propertySearch.setProximityMode(false);
    this.hideProximitySpinner();
    this.cleanup();
  }

  /**
   * Update the search input with the full city and state for clarity
   * @param {string} query - Original search query
   */
  updateSearchInputWithLocation(query) {
    if (!this.propertySearch.searchInput) return;

    const normalizedQuery = query.toLowerCase().trim();
    const mockCoordinates = this.proximitySearch.getMockCoordinates();

    // Find the best matching location from our known coordinates
    let bestMatch = null;
    let bestMatchKey = '';
    let bestDistance = Infinity;

    // First try exact match
    if (mockCoordinates[normalizedQuery]) {
      bestMatch = mockCoordinates[normalizedQuery];
      bestMatchKey = normalizedQuery;
      bestDistance = 0;
      console.log(`📍 Exact match found for "${query}" -> "${bestMatchKey}"`);
    } else {
      // Try fuzzy matching with stricter rules
      const keys = Object.keys(mockCoordinates);

      for (const key of keys) {
        const distance = this.levenshteinDistance(normalizedQuery, key);

        // Much stricter matching rules
        const maxAllowedDistance = Math.min(
          2,
          Math.floor(normalizedQuery.length * 0.25)
        ); // Max 25% error, max 2 chars

        if (distance < bestDistance && distance <= maxAllowedDistance) {
          bestDistance = distance;
          bestMatch = mockCoordinates[key];
          bestMatchKey = key;
        }
      }

      if (bestMatch) {
        console.log(
          `📍 Fuzzy match found for "${query}" -> "${bestMatchKey}" (distance: ${bestDistance})`
        );
      } else {
        console.log(
          `📍 No suitable match found for "${query}" (best distance was > ${Math.min(2, Math.floor(normalizedQuery.length * 0.25))})`
        );
        return; // Don't update if no good match found
      }
    }

    if (bestMatch && bestMatchKey) {
      // Format the location nicely (e.g., "Dallas, TX" or "Oklahoma City, OK")
      const formattedLocation = this.formatLocationName(bestMatchKey);

      // Update the search input
      this.propertySearch.searchInput.value = formattedLocation;

      console.log(`📍 Updated search input to: "${formattedLocation}"`);
    }
  }

  /**
   * Check if search input update is needed
   * @param {string} newLocationName - New location name to set
   * @returns {boolean} - Whether update is needed
   */
  isSearchInputUpdateNeeded(newLocationName) {
    if (!this.propertySearch.searchInput) return false;

    const currentInput = this.propertySearch.searchInput.value.trim();

    // Update is needed if:
    // 1. Current input is different from new location name
    // 2. User has finished typing
    // 3. Current input matches what we expect (lastUserInput)

    const inputMatches =
      currentInput === this.lastUserInput || !this.lastUserInput;
    const locationDifferent = currentInput !== newLocationName;
    const userFinishedTyping = this.isSafeToUpdateSearchInput();

    return inputMatches && locationDifferent && userFinishedTyping;
  }

  /**
   * Update search input with a formatted location name
   * @param {string} locationName - Location name to set in search input
   */
  updateSearchInputWithFormattedLocation(locationName) {
    if (!this.propertySearch.searchInput) return;

    // Check if update is needed
    if (!this.isSearchInputUpdateNeeded(locationName)) {
      console.log(`⏸️ Skipping search input update - not needed or not safe`);
      return;
    }

    // Get current input and update lastUserInput if it's stale
    const currentInput = this.propertySearch.searchInput.value.trim();

    // If lastUserInput is empty or stale, update it with current input
    if (!this.lastUserInput || this.lastUserInput !== currentInput) {
      console.log(
        `🔄 Updating lastUserInput from "${this.lastUserInput}" to "${currentInput}"`
      );
      this.lastUserInput = currentInput;
    }

    // Don't update if the user has typed something different since we last checked
    if (currentInput !== this.lastUserInput) {
      console.log(
        `⏸️ Skipping search input update - user input changed from "${this.lastUserInput}" to "${currentInput}"`
      );
      return;
    }

    // Don't update if the new location name is the same as current input
    if (currentInput === locationName) {
      console.log(
        `⏸️ Skipping search input update - already set to "${locationName}"`
      );
      return;
    }

    this.propertySearch.searchInput.value = locationName;
    console.log(
      `📍 Updated search input from "${currentInput}" to "${locationName}"`
    );
  }

  /**
   * Debounced update of search input - waits for user to stop typing
   * @param {string} locationName - Location name to set in search input
   */
  debouncedUpdateSearchInput(locationName) {
    // Clear any existing debounce timeout
    if (this.searchInputUpdateDebounce) {
      clearTimeout(this.searchInputUpdateDebounce);
    }

    // Set a new timeout to update the search input after user stops typing
    this.searchInputUpdateDebounce = setTimeout(() => {
      // Double-check that user has finished typing before updating
      if (this.isSafeToUpdateSearchInput()) {
        this.updateSearchInputWithFormattedLocation(locationName);
      } else {
        console.log(`⏸️ Skipping debounced update - user still typing`);
      }
      this.searchInputUpdateDebounce = null;
    }, 1000); // Reduced from 1.5 seconds to 1 second for better responsiveness
  }

  /**
   * Force update search input immediately (use with caution)
   * @param {string} locationName - Location name to set in search input
   */
  forceUpdateSearchInput(locationName) {
    if (!this.propertySearch.searchInput) return;

    const currentInput = this.propertySearch.searchInput.value.trim();

    // Don't update if the new location name is the same as current input
    if (currentInput === locationName) {
      console.log(
        `⏸️ Skipping forced update - already set to "${locationName}"`
      );
      return;
    }

    this.propertySearch.searchInput.value = locationName;
    console.log(
      `📍 Force updated search input from "${currentInput}" to "${locationName}"`
    );
  }

  /**
   * Manually trigger search input update (for debugging/testing)
   * @param {string} locationName - Location name to set in search input
   * @param {boolean} force - Whether to force update even if user is typing
   */
  triggerSearchInputUpdate(locationName, force = false) {
    if (!this.propertySearch.searchInput) return;

    if (force) {
      this.forceUpdateSearchInput(locationName);
    } else {
      this.updateSearchInputWithFormattedLocation(locationName);
    }
  }

  /**
   * Get current search input state for debugging
   * @returns {Object} - Current search input state
   */
  getSearchInputState() {
    if (!this.propertySearch.searchInput) return null;

    return {
      currentValue: this.propertySearch.searchInput.value,
      lastUserInput: this.lastUserInput,
      isUserTyping: this.isUserTyping,
      isSafeToUpdate: this.isSafeToUpdateSearchInput(),
      typingTimeout: !!this.userTypingTimeout,
      updateTimeout: !!this.searchInputUpdateDebounce,
    };
  }

  /**
   * Create the proximity search spinner
   */
  createProximitySpinner() {
    if (this.proximitySpinner) return;

    this.proximitySpinner = document.createElement('div');
    this.proximitySpinner.className = 'proximity-search-spinner';
    this.proximitySpinner.innerHTML = `
      <div class="spinner-container">
        <div class="carousel-spinner">
          <svg class="spinner-svg" viewBox="0 0 50 50">
            <circle class="spinner-circle" cx="25" cy="25" r="20" fill="none" stroke-width="4"></circle>
          </svg>
        </div>
        <p class="spinner-text">Searching nearby properties...</p>
      </div>
    `;

    // Add CSS styles if not already present
    this.ensureProximitySpinnerStyles();
  }

  /**
   * Show the proximity search spinner
   */
  showProximitySpinner() {
    if (this.isProximitySearching) return;

    this.isProximitySearching = true;

    // Create spinner if it doesn't exist
    this.createProximitySpinner();

    // Hide the no results message if it's showing
    this.propertySearch.toggleNoResults(false);

    // Add spinner to the properties grid
    const propertiesGrid = document.getElementById('properties-grid');
    if (propertiesGrid) {
      propertiesGrid.appendChild(this.proximitySpinner);
    }
  }

  /**
   * Hide the proximity search spinner
   */
  hideProximitySpinner() {
    if (!this.isProximitySearching) return;

    this.isProximitySearching = false;

    if (this.proximitySpinner && this.proximitySpinner.parentNode) {
      this.proximitySpinner.remove();
    }
  }

  /**
   * Enhanced toggle no results with longer timeout for proximity search
   * @param {boolean} show - Whether to show no results
   * @param {number} delay - Delay in milliseconds (default 2000 for proximity search)
   */
  toggleNoResultsWithDelay(show, delay = 2000) {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    // Clear any existing timeout
    if (this.propertySearch.noResultsTimeout) {
      clearTimeout(this.propertySearch.noResultsTimeout);
    }

    if (show) {
      // Use longer delay for proximity search
      this.propertySearch.noResultsTimeout = setTimeout(
        () => this.propertySearch._toggleNoResultsDom(true),
        delay
      );
    } else {
      this.propertySearch._toggleNoResultsDom(false);
    }
  }

  /**
   * Ensure proximity spinner CSS styles are loaded
   */
  ensureProximitySpinnerStyles() {
    if (document.getElementById('proximity-spinner-styles')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'proximity-spinner-styles';
    style.textContent = `
      .proximity-search-spinner {
        position: absolute;
        top: 60%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10;
        border-radius: 16px;
        padding: 2rem;
      }

      .spinner-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }

      .spinner-text {
        color: white;
        font-size: 1rem;
        font-weight: 500;
        margin: 0;
        text-align: center;
      }

      .proximity-search-spinner .carousel-spinner {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
      }

      .proximity-search-spinner .spinner-svg {
        width: 60px;
        height: 60px;
        animation: spinner-rotate 2s linear infinite;
        transform-origin: center center;
      }

      .proximity-search-spinner .spinner-circle {
        stroke-dasharray: 150, 200;
        stroke-dashoffset: -10;
        stroke-linecap: round;
        animation:
          spinner-dash 1.5s ease-in-out infinite,
          spinner-color 6s ease-in-out infinite;
      }

      @keyframes spinner-rotate {
        100% {
          transform: rotate(360deg);
        }
      }

      @keyframes spinner-dash {
        0% {
          stroke-dasharray: 1, 200;
          stroke-dashoffset: 0;
        }
        50% {
          stroke-dasharray: 89, 200;
          stroke-dashoffset: -35;
        }
        100% {
          stroke-dasharray: 89, 200;
          stroke-dashoffset: -124;
        }
      }

      @keyframes spinner-color {
        0%,
        100% {
          stroke: var(--teal);
        }
        20% {
          stroke: var(--gradient-orange);
        }
        40% {
          stroke: var(--gradient-purple);
        }
        60% {
          stroke: var(--gradient-blue);
        }
        80% {
          stroke: var(--cyan);
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Test tooltip functionality (for debugging)
   * @param {string} testText - Text to show in tooltip
   */
  testTooltip(testText = 'Test tooltip from city center') {
    console.log('🧪 Testing tooltip functionality');

    // Create a test element
    const testElement = document.createElement('div');
    testElement.style.cssText = `
      position: fixed;
      top: 50px;
      left: 50px;
      width: 100px;
      height: 30px;
      background: red;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 10000;
    `;
    testElement.textContent = 'Test Badge';
    document.body.appendChild(testElement);

    // Setup tooltip
    this.setupTooltip(testElement, testText);

    console.log(
      '🧪 Test tooltip element created. Hover over the red box to test.'
    );

    // Remove after 10 seconds
    setTimeout(() => {
      if (testElement.parentNode) {
        testElement.remove();
        console.log('🧪 Test tooltip element removed');
      }
    }, 10000);
  }

  /**
   * Check if tooltip CSS is loaded
   * @returns {boolean} - Whether tooltip CSS is available
   */
  isTooltipCSSLoaded() {
    const testElement = document.createElement('div');
    testElement.className = 'proximity-tooltip';
    document.body.appendChild(testElement);

    const styles = window.getComputedStyle(testElement);
    const hasStyles = styles.position === 'fixed' && styles.background !== '';

    testElement.remove();
    return hasStyles;
  }

  /**
   * Test proximity spinner functionality (for debugging)
   * @param {number} duration - How long to show the spinner (in milliseconds)
   */
  testProximitySpinner(duration = 3000) {
    this.showProximitySpinner();

    setTimeout(() => {
      this.hideProximitySpinner();
    }, duration);
  }

  /**
   * Get formatted location name from coordinates using reverse geocoding
   * @param {Object} coordinates - Coordinates {lat, lng}
   * @param {string} originalQuery - Original search query
   * @returns {Promise<string>} - Formatted location name
   */
  async getFormattedLocationFromCoords(coordinates, originalQuery) {
    try {
      // Try reverse geocoding with Nominatim
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${coordinates.lat}&lon=${coordinates.lng}&format=json&addressdetails=1`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'AshtonGray/1.0' },
      });

      if (response.ok) {
        const data = await response.json();

        if (data && data.address) {
          const address = data.address;

          // Try to extract city and state
          let city =
            address.city || address.town || address.village || address.county;
          let state = address.state;

          if (city && state) {
            // Convert full state name to abbreviation
            const stateAbbr = this.getStateAbbreviation(state);
            const formattedLocation = `${city}, ${stateAbbr}`;
            console.log(
              `📍 Reverse geocoding: "${originalQuery}" -> "${formattedLocation}"`
            );
            return formattedLocation;
          } else if (city) {
            // Just city name
            console.log(
              `📍 Reverse geocoding: "${originalQuery}" -> "${city}"`
            );
            return city;
          } else if (state) {
            // Just state abbreviation
            const stateAbbr = this.getStateAbbreviation(state);
            console.log(
              `📍 Reverse geocoding: "${originalQuery}" -> "${stateAbbr}"`
            );
            return stateAbbr;
          }
        }
      }
    } catch (error) {
      console.warn('Reverse geocoding failed:', error);
    }

    // Fallback: return the original query
    return originalQuery;
  }

  /**
   * Convert full state name to abbreviation
   * @param {string} stateName - Full state name
   * @returns {string} - State abbreviation
   */
  getStateAbbreviation(stateName) {
    const stateMap = {
      alabama: 'AL',
      alaska: 'AK',
      arizona: 'AZ',
      arkansas: 'AR',
      california: 'CA',
      colorado: 'CO',
      connecticut: 'CT',
      delaware: 'DE',
      florida: 'FL',
      georgia: 'GA',
      hawaii: 'HI',
      idaho: 'ID',
      illinois: 'IL',
      indiana: 'IN',
      iowa: 'IA',
      kansas: 'KS',
      kentucky: 'KY',
      louisiana: 'LA',
      maine: 'ME',
      maryland: 'MD',
      massachusetts: 'MA',
      michigan: 'MI',
      minnesota: 'MN',
      mississippi: 'MS',
      missouri: 'MO',
      montana: 'MT',
      nebraska: 'NE',
      nevada: 'NV',
      'new hampshire': 'NH',
      'new jersey': 'NJ',
      'new mexico': 'NM',
      'new york': 'NY',
      'north carolina': 'NC',
      'north dakota': 'ND',
      ohio: 'OH',
      oklahoma: 'OK',
      oregon: 'OR',
      pennsylvania: 'PA',
      'rhode island': 'RI',
      'south carolina': 'SC',
      'south dakota': 'SD',
      tennessee: 'TN',
      texas: 'TX',
      utah: 'UT',
      vermont: 'VT',
      virginia: 'VA',
      washington: 'WA',
      'west virginia': 'WV',
      wisconsin: 'WI',
      wyoming: 'WY',
    };

    const normalizedState = stateName.toLowerCase().trim();
    return stateMap[normalizedState] || stateName.toUpperCase();
  }

  /**
   * Format location name for display
   * @param {string} locationKey - Location key from coordinates
   * @returns {string} - Formatted location name
   */
  formatLocationName(locationKey) {
    // Handle special cases and abbreviations
    const specialCases = {
      okc: 'Oklahoma City, OK',
      dal: 'Dallas, TX',
      atx: 'Austin, TX',
      hou: 'Houston, TX',
      dfw: 'Dallas-Fort Worth, TX',
      'mt. juliet': 'Mt. Juliet, TN',
      'mt juliet': 'Mt. Juliet, TN',
      'st. petersburg': 'St. Petersburg, FL',
      'new braunfels': 'New Braunfels, TX',
      'panama city beach': 'Panama City Beach, FL',
      'new port richey': 'New Port Richey, FL',
      'pea ridge': 'Pea Ridge, AR',
      waco: 'Waco, TX',
      'pea ridge, ar': 'Pea Ridge, AR',
      'springdale, ar': 'Springdale, AR',
      'huntsville, al': 'Huntsville, AL',
      'mt. juliet, tn': 'Mt. Juliet, TN',
      'mt juliet, tn': 'Mt. Juliet, TN',
      'st. petersburg, fl': 'St. Petersburg, FL',
      'new braunfels, tx': 'New Braunfels, TX',
      'panama city beach, fl': 'Panama City Beach, FL',
      'new port richey, fl': 'New Port Richey, FL',
      'odessa, fl': 'Odessa, FL',
      'odessa fl': 'Odessa, FL',
    };

    if (specialCases[locationKey]) {
      return specialCases[locationKey];
    }

    // Handle state-only queries
    const stateOnly = {
      oklahoma: 'OK',
      texas: 'TX',
      florida: 'FL',
      arizona: 'AZ',
      alabama: 'AL',
      tennessee: 'TN',
      arkansas: 'AR',
    };

    if (stateOnly[locationKey]) {
      return stateOnly[locationKey];
    }

    // Handle city, state format
    if (locationKey.includes(',')) {
      const [city, state] = locationKey.split(',').map((s) => s.trim());
      return `${this.capitalizeFirst(city)}, ${state.toUpperCase()}`;
    }

    // Handle city-only queries by finding the state
    const cityStateMap = {
      dallas: 'Dallas, TX',
      'fort worth': 'Fort Worth, TX',
      arlington: 'Arlington, TX',
      plano: 'Plano, TX',
      garland: 'Garland, TX',
      celina: 'Celina, TX',
      mckinney: 'McKinney, TX',
      prosper: 'Prosper, TX',
      sherman: 'Sherman, TX',
      roanoke: 'Roanoke, TX',
      watauga: 'Watauga, TX',
      mansfield: 'Mansfield, TX',
      haslet: 'Haslet, TX',
      cypress: 'Cypress, TX',
      spring: 'Spring, TX',
      humble: 'Humble, TX',
      fate: 'Fate, TX',
      northlake: 'Northlake, TX',
      kyle: 'Kyle, TX',
      austin: 'Austin, TX',
      houston: 'Houston, TX',
      'san antonio': 'San Antonio, TX',
      irving: 'Irving, TX',
      waco: 'Waco, TX',
      'oklahoma city': 'Oklahoma City, OK',
      edmond: 'Edmond, OK',
      tulsa: 'Tulsa, OK',
      'broken arrow': 'Broken Arrow, OK',
      bartlesville: 'Bartlesville, OK',
      weatherford: 'Weatherford, OK',
      yukon: 'Yukon, OK',
      norman: 'Norman, OK',
      mustang: 'Mustang, OK',
      tallahassee: 'Tallahassee, FL',
      jacksonville: 'Jacksonville, FL',
      freeport: 'Freeport, FL',
      palmetto: 'Palmetto, FL',
      ocala: 'Ocala, FL',
      riverview: 'Riverview, FL',
      venice: 'Venice, FL',
      peoria: 'Peoria, AZ',
    };

    if (cityStateMap[locationKey]) {
      return cityStateMap[locationKey];
    }

    // Fallback: capitalize the location
    return this.capitalizeFirst(locationKey);
  }

  /**
   * Capitalize first letter of each word
   * @param {string} str - String to capitalize
   * @returns {string} - Capitalized string
   */
  capitalizeFirst(str) {
    return str
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Calculate Levenshtein distance for fuzzy matching
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {number} - Distance between strings
   */
  levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[str2.length][str1.length];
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

      // Dispatch event to notify that proximity integration is ready
      document.dispatchEvent(new CustomEvent('proximityIntegrationReady'));
    } else {
      // Retry in a short interval
      setTimeout(initProximity, 100);
    }
  };

  initProximity();
});

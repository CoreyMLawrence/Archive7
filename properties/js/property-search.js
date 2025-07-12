// Property Search with Smart Filtering
class PropertySearch {
  constructor() {
    this.properties = [];
    this.filteredProperties = [];
    this.searchInput = null;
    this.searchClear = null;
    this.resultsCount = null;
    this.stateFilter = null;
    this.statusFilter = null;
    this.debounceTimeout = null;
    this.isSearchActive = false; // Track if search is currently active
    this.searchToken = 0; // Token to prevent stale searches from interfering
    this.noResultsTimeout = null; // Delay "no results" banner to prevent flash
    this.activeFilters = {
      state: '',
      status: '',
    };

    // Proximity search integration
    this.proximityEnabled = false;
    this.proximityIntegration = null;

    // Original order management for proximity search
    this.originalOrder = []; // Store original property order
    this.isProximityMode = false; // Track if we're in proximity mode
    this.lastProximityQuery = ''; // Track last proximity query for state management

    // State and location aliases for smart matching
    this.stateAliases = {
      texas: ['tx', 'texas', 'lone star state'],
      oklahoma: ['ok', 'oklahoma', 'sooner state'],
      florida: ['fl', 'florida', 'sunshine state'],
      california: ['ca', 'california', 'golden state'],
      'new york': ['ny', 'new york', 'empire state'],
      georgia: ['ga', 'georgia', 'peach state'],
      'north carolina': ['nc', 'north carolina', 'tar heel state'],
      tennessee: ['tn', 'tennessee', 'volunteer state'],
      arizona: ['az', 'arizona', 'grand canyon state'],
      colorado: ['co', 'colorado', 'centennial state'],
    };

    // City aliases and common misspellings
    this.cityAliases = {
      houston: ['houston', 'h-town', 'space city'],
      dallas: ['dallas', 'big d', 'dfw'],
      austin: ['austin', 'atx', 'live music capital'],
      'san antonio': ['san antonio', 'sa', 'alamo city'],
      'fort worth': ['fort worth', 'fw', 'cowtown'],
      'oklahoma city': ['oklahoma city', 'okc', 'ok city'],
      tulsa: ['tulsa', 't-town'],
      miami: ['miami', 'magic city'],
      orlando: ['orlando', 'o-town'],
      atlanta: ['atlanta', 'atl', 'hotlanta'],
      phoenix: ['phoenix', 'phx', 'valley of the sun'],
      denver: ['denver', 'mile high city'],
    };

    // Complete mapping of states to their abbreviations
    this.stateMap = {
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

    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () =>
        this.setupEventListeners()
      );
    } else {
      this.setupEventListeners();
    }
  }

  setupEventListeners() {
    this.searchInput = document.getElementById('property-search');
    this.searchClear = document.getElementById('search-clear');
    this.resultsCount = document.getElementById('search-results-count');
    this.stateFilter = document.getElementById('state-filter');
    this.statusFilter = document.getElementById('status-filter');

    if (!this.searchInput) return;

    // Search input events
    this.searchInput.addEventListener('input', (e) =>
      this.handleSearch(e.target.value)
    );
    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.clearSearch();
      }
    });
    this.searchInput.addEventListener('focus', () =>
      this.animateFocus(this.searchInput.closest('.search-box'), true)
    );
    this.searchInput.addEventListener('blur', () =>
      this.animateFocus(this.searchInput.closest('.search-box'), false)
    );

    // Clear button event
    if (this.searchClear) {
      this.searchClear.addEventListener('click', () => this.clearSearch());
    }

    // Filter dropdown events
    if (this.stateFilter) {
      const arrow = this.stateFilter.nextElementSibling;
      this.stateFilter.addEventListener('change', (e) => {
        this.handleFilter('state', e.target.value);
        if (arrow) arrow.classList.remove('rotated'); // Ensure arrow resets on selection
      });
      this.stateFilter.addEventListener('focus', () => {
        this.animateFocus(
          this.stateFilter.closest('.filter-dropdown'),
          true,
          true
        );
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 180,
            scale: 1.18,
            boxShadow: '0 2px 8px rgba(74,144,226,0.10)',
            duration: 0.44,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
      this.stateFilter.addEventListener('blur', () => {
        this.animateFocus(
          this.stateFilter.closest('.filter-dropdown'),
          false,
          true
        );
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 0,
            scale: 1,
            boxShadow: '0 0px 0px rgba(0,0,0,0)',
            duration: 0.38,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
      this.stateFilter.addEventListener('change', () => {
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 0,
            scale: 1,
            boxShadow: '0 0px 0px rgba(0,0,0,0)',
            duration: 0.38,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
    }

    if (this.statusFilter) {
      const arrow = this.statusFilter.nextElementSibling;
      this.statusFilter.addEventListener('change', (e) => {
        this.handleFilter('status', e.target.value);
        if (arrow) arrow.classList.remove('rotated'); // Ensure arrow resets on selection
      });
      this.statusFilter.addEventListener('focus', () => {
        this.animateFocus(
          this.statusFilter.closest('.filter-dropdown'),
          true,
          true
        );
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 180,
            scale: 1.18,
            boxShadow: '0 2px 8px rgba(74,144,226,0.10)',
            duration: 0.44,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
      this.statusFilter.addEventListener('blur', () => {
        this.animateFocus(
          this.statusFilter.closest('.filter-dropdown'),
          false,
          true
        );
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 0,
            scale: 1,
            boxShadow: '0 0px 0px rgba(0,0,0,0)',
            duration: 0.38,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
      this.statusFilter.addEventListener('change', () => {
        if (arrow && window.gsap) {
          gsap.to(arrow, {
            rotate: 0,
            scale: 1,
            boxShadow: '0 0px 0px rgba(0,0,0,0)',
            duration: 0.38,
            ease: 'cubic-bezier(0.55,0.15,0.35,1)',
          });
        }
      });
    } // Listen for properties loaded event
    document.addEventListener('propertiesLoaded', (e) => {
      // Normalize property IDs to strings to prevent type mismatches
      this.properties = e.detail.properties.map((p) => ({
        ...p,
        id: String(p.id),
      }));
      this.filteredProperties = [...this.properties];
      this.populateStateFilter();
    });

    // Listen for cache cleared event to reset search state
    document.addEventListener('cacheCleared', () => {
      console.log('🔄 Search cache cleared - resetting state');
      this.clearAll();
      this.isProximityMode = false;
      this.lastProximityQuery = '';
      this.lastProximityResults = [];
      this.originalOrder = [];
    });

    // Listen for search value restoration events (mobile compatibility)
    if (this.searchInput) {
      this.searchInput.addEventListener('searchValueRestored', (e) => {
        console.log('🔄 Search value restored:', e.detail.value);
        // Ensure the value is properly set and visible
        this.searchInput.value = e.detail.value;
        this.searchInput.setAttribute('value', e.detail.value);

        // Force a re-render by triggering focus/blur
        this.searchInput.focus();
        setTimeout(() => {
          this.searchInput.blur();
        }, 10);
      });
    }
  }
  handleSearch(query) {
    // Clear existing timeout
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }

    // Track if search is becoming active or inactive
    const newSearchActiveState = query.trim().length > 0;
    const searchBox = this.searchInput.closest('.search-box');

    // If search is becoming active, clear filters
    if (newSearchActiveState && this.hasActiveFilters()) {
      this.clearFiltersOnly();
    }

    if (newSearchActiveState !== this.isSearchActive) {
      this.isSearchActive = newSearchActiveState;
      if (this.isSearchActive) {
        if (searchBox) searchBox.classList.add('active');
      } else {
        if (searchBox) searchBox.classList.remove('active');
      }
    }

    // Bump token for this keystroke to prevent stale searches
    const currentToken = ++this.searchToken;

    // Improved debounce timing for better responsiveness
    const debounceDelay = query.trim().length === 0 ? 100 : 300; // Faster for clearing

    this.debounceTimeout = setTimeout(() => {
      this.performSearch(query, currentToken);
      // Scroll to first row after search with shorter delay
      setTimeout(() => this.scrollToFirstRow(), 300);
    }, debounceDelay);
  }
  performSearch(query, token) {
    // Drop stale searches - this prevents race conditions
    if (token !== this.searchToken) return;

    const trimmedQuery = query.trim();
    const searchBox = this.searchInput.closest('.search-box');

    // Show/hide clear button
    this.toggleClearButton(trimmedQuery.length > 0);

    if (trimmedQuery.length === 0) {
      // Search is being cleared - mark as inactive
      this.isSearchActive = false;
      if (searchBox) searchBox.classList.remove('active');
    } else {
      // Mark search as active
      this.isSearchActive = true;
      if (searchBox && !searchBox.classList.contains('active')) {
        searchBox.classList.add('active');
      }
    }

    // Apply all filters (including search)
    this.applyAllFilters();
  }

  matchesProperty(property, query) {
    const normalizedQuery = this.normalizeString(query);
    const queryTerms = normalizedQuery
      .split(/\s+/)
      .filter((term) => term.length > 0);

    // Extract searchable text from property
    const searchableText = this.getSearchableText(property);

    // Check if all query terms match somewhere in the property data
    return queryTerms.every((term) => this.termMatches(searchableText, term));
  }

  getSearchableText(property) {
    // Extract city and state from address for better matching
    const address = property.address || '';
    const { city, state } = this.parseCityState(address);

    // Get full state name from abbreviation for better matching
    let stateName = '';
    if (state) {
      // Find the full state name from the abbreviation
      for (const [name, abbr] of Object.entries(this.stateMap)) {
        if (abbr === state) {
          stateName = name;
          break;
        }
      }
    }

    const texts = [
      property.name || '',
      address,
      city,
      state, // Keep abbreviation
      stateName, // Add full state name
      this.extractLocationComponents(address),
    ];
    return texts.filter(Boolean).join(' ').toLowerCase();
  }

  extractLocationComponents(address) {
    // Extract city and state robustly from address
    const { city, state } = this.parseCityState(address);
    const components = [];
    if (city) components.push(city);
    if (state) components.push(state);
    return components.join(' ');
  }

  // New helper to robustly parse city and state from address
  parseCityState(address) {
    // Try to match patterns like "123 Main St, Dallas, TX 75201" or "Dallas, TX"
    let city = '',
      state = '';
    // Match: ... , City, ST ...
    let match = address.match(/,\s*([^,]+),\s*([A-Z]{2})\b/);
    if (match) {
      city = match[1].trim();
      state = match[2].trim();
      return { city, state };
    }
    // Match: City, ST ... (no leading comma)
    match = address.match(/^([^,]+),\s*([A-Z]{2})\b/);
    if (match) {
      city = match[1].trim();
      state = match[2].trim();
      return { city, state };
    }
    // Match: ... , City ...
    match = address.match(/,\s*([^,]+)\b/);
    if (match) {
      city = match[1].trim();
      return { city, state: '' };
    }
    // Fallback: try to get city as first word(s) before comma
    match = address.match(/^([^,]+)\b/);
    if (match) {
      city = match[1].trim();
    }
    return { city, state };
  }

  termMatches(searchableText, term) {
    // Direct match
    if (searchableText.includes(term)) {
      return true;
    }

    // PRIORITY: Smart state matching - check if term could be a state abbreviation or partial name
    const stateMatch = this.isStateMatch(term);
    if (stateMatch) {
      // Check if the searchable text contains either the state name or abbreviation
      if (
        searchableText.includes(stateMatch.name) ||
        searchableText.includes(stateMatch.abbr.toLowerCase())
      ) {
        return true;
      }
    }

    // State alias matching (for nicknames like "Lone Star State")
    for (const [stateName, aliases] of Object.entries(this.stateAliases)) {
      if (
        aliases.includes(term) &&
        aliases.some((alias) => searchableText.includes(alias))
      ) {
        return true;
      }
    }

    // City alias matching
    for (const [cityName, aliases] of Object.entries(this.cityAliases)) {
      if (
        aliases.includes(term) &&
        aliases.some((alias) => searchableText.includes(alias))
      ) {
        return true;
      }
    }

    const words = searchableText.split(/\s+/);

    // Word boundary matching - prioritize matches at word beginnings
    for (const word of words) {
      if (word.startsWith(term)) {
        return true;
      }
    }

    // Fuzzy matching with dynamic threshold based on word length
    for (const word of words) {
      if (word.length >= 3 && term.length >= 3) {
        const distance = this.levenshteinDistance(word, term);
        // More strict threshold for longer words
        const maxLength = Math.max(word.length, term.length);
        const thresholdPercentage =
          maxLength <= 4
            ? 0.25
            : maxLength <= 6
              ? 0.2
              : maxLength <= 8
                ? 0.15
                : 0.1;
        const threshold = Math.floor(maxLength * thresholdPercentage);

        if (distance <= threshold) {
          return true;
        }
      }
    }

    // Smart partial matching based on term length
    if (term.length < 4) {
      // For short search terms, be more lenient to show more results
      for (const word of words) {
        if (word.startsWith(term)) {
          return true;
        }
      }
    } else {
      // For longer terms, require more precise matches
      // Only match words that contain the term as a substantial part
      for (const word of words) {
        // Only match if the word contains the term, not if term contains the word
        if (word.includes(term)) {
          return true;
        }

        // For longer words, allow partial match if term is mostly contained at beginning
        if (word.length >= 5 && term.length >= 5) {
          // Match first 70% of the search term against word beginnings
          const termPrefix = term.substring(0, Math.ceil(term.length * 0.7));
          if (word.startsWith(termPrefix)) {
            return true;
          }
        }
      }
    }

    return false;
  }

  normalizeString(str) {
    return str
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  levenshteinDistance(str1, str2) {
    const matrix = Array(str2.length + 1)
      .fill(null)
      .map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1, // deletion
          matrix[j - 1][i] + 1, // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }

    return matrix[str2.length][str1.length];
  }
  updateResults() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    const query = (this.searchInput?.value || '').trim();
    const visibleIDs = new Set(
      this.filteredProperties.map((p) => String(p.id))
    );
    const cards = grid.querySelectorAll('.property-card');
    const willShow = [];
    let anythingShown = false;

    cards.forEach((card) => {
      const id = card.dataset.propertyId; // already a string
      const shouldBeVisible = visibleIDs.has(id);

      if (shouldBeVisible) {
        anythingShown = true;
        if (card.classList.contains('hidden')) {
          card.classList.remove('hidden');
          willShow.push(card); // animate only cards that just became visible
        }

        // Clear highlighting first if no query
        if (!query) {
          card.classList.remove('highlighted');
          const titleElement = card.querySelector('.property-card-title');
          const addressElement = card.querySelector('.property-card-address');

          if (titleElement && titleElement.dataset.originalText) {
            titleElement.innerHTML = titleElement.dataset.originalText;
          }
          if (addressElement && addressElement.dataset.originalText) {
            addressElement.innerHTML = addressElement.dataset.originalText;
          }
        } else {
          // Find the property data for highlighting
          const property = this.filteredProperties.find(
            (p) => String(p.id) === id
          );
          if (property) {
            this.highlightMatches(card, property, query);
          }
        }
      } else {
        card.classList.add('hidden');
        card.classList.remove('highlighted');
      }
    });

    this.toggleNoResults(!anythingShown && query);
    this.animateResults(willShow);
  }
  highlightMatches(card, property, query) {
    const queryTerms = this.normalizeString(query)
      .split(/\s+/)
      .filter((term) => term.length > 0);

    const titleElement = card.querySelector('.property-card-title');
    const addressElement = card.querySelector('.property-card-address');

    if (titleElement) {
      // Store original text if not already stored
      if (!titleElement.dataset.originalText) {
        titleElement.dataset.originalText = titleElement.innerHTML;
      }
      titleElement.innerHTML = this.highlightText(
        property.name || '',
        queryTerms
      );
    }

    if (addressElement) {
      // Store original text if not already stored
      if (!addressElement.dataset.originalText) {
        addressElement.dataset.originalText = addressElement.innerHTML;
      }
      addressElement.innerHTML = this.highlightText(
        property.address || '',
        queryTerms
      );
    }

    card.classList.add('highlighted');
  }
  highlightText(text, queryTerms) {
    if (!text || !queryTerms || queryTerms.length === 0) {
      return text;
    }

    // Filter terms that are meaningful for highlighting
    const validTerms = queryTerms
      .filter((term) => term.length >= 2)
      .sort((a, b) => b.length - a.length); // Longest first to avoid nested issues

    if (validTerms.length === 0) {
      return text;
    }

    let result = text;

    // Process each term with safer approach to avoid malformed HTML
    validTerms.forEach((term) => {
      const escapedTerm = this.escapeRegex(term);

      // Split text by existing HTML tags to avoid nested highlighting
      const parts = result.split(/(<[^>]*>)/);

      for (let i = 0; i < parts.length; i += 2) {
        // Only process text parts (even indices)
        const textPart = parts[i];
        if (textPart && !textPart.includes('<')) {
          // Simple case-insensitive replacement for text-only parts
          const regex = new RegExp(`(${escapedTerm})`, 'gi');
          parts[i] = textPart.replace(
            regex,
            '<span class="highlight">$1</span>'
          );
        }
      }

      result = parts.join('');
    });

    return result;
  }

  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  animateResults(cards) {
    if (!cards.length || !window.gsap) return;

    // Reset and animate visible cards
    gsap.set(cards, { opacity: 0, y: 20 });
    gsap.to(cards, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      stagger: 0.05,
      ease: 'power2.out',
    });
  }
  toggleNoResults(show) {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    if (this.noResultsTimeout) clearTimeout(this.noResultsTimeout);

    if (show) {
      // delay just one animation frame (16 ms)
      this.noResultsTimeout = setTimeout(
        () => this._toggleNoResultsDom(true),
        16
      );
    } else {
      this._toggleNoResultsDom(false);
    }
  }

  _toggleNoResultsDom(show) {
    let noResultsEl = document.querySelector('#properties-grid .no-results');
    if (show && !noResultsEl) {
      noResultsEl = document.createElement('div');
      noResultsEl.className = 'no-results';
      noResultsEl.innerHTML = `
        <h3>No properties found</h3>
        <p>Try adjusting your search terms or browse all our available properties.</p>`;
      document.getElementById('properties-grid').appendChild(noResultsEl);

      // Animate in
      if (window.gsap) {
        gsap.from(noResultsEl, {
          opacity: 0,
          y: 20,
          duration: 0.4,
          ease: 'power2.out',
        });
      }
    } else if (!show && noResultsEl) {
      noResultsEl.remove();
    }
  }

  toggleClearButton(show) {
    if (!this.searchClear) return;

    if (show) {
      this.searchClear.style.display = 'flex';
      setTimeout(() => this.searchClear.classList.add('visible'), 10);
    } else {
      this.searchClear.classList.remove('visible');
      setTimeout(() => {
        if (!this.searchClear.classList.contains('visible')) {
          this.searchClear.style.display = 'none';
        }
      }, 200);
    }
  }

  showResultsCount(count, query) {
    if (!this.resultsCount) return;

    const total = this.properties.length;
    const text =
      count === total
        ? `Showing all ${total} properties`
        : `Found ${count} of ${total} properties`;

    this.resultsCount.textContent = text;
    this.resultsCount.classList.add('visible');
  }

  hideResultsCount() {
    if (!this.resultsCount) return;
    this.resultsCount.classList.remove('visible');
  }
  clearAllHighlighting() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    const allCards = grid.querySelectorAll('.property-card');
    allCards.forEach((card) => {
      card.classList.remove('highlighted');

      const titleElement = card.querySelector('.property-card-title');
      const addressElement = card.querySelector('.property-card-address');

      // Restore original text if available, otherwise safely remove highlights
      if (titleElement) {
        if (titleElement.dataset.originalText) {
          titleElement.innerHTML = titleElement.dataset.originalText;
        } else {
          // Safer fallback: remove highlight spans but preserve structure
          this.removeHighlightSpans(titleElement);
        }
      }

      if (addressElement) {
        if (addressElement.dataset.originalText) {
          addressElement.innerHTML = addressElement.dataset.originalText;
        } else {
          // Safer fallback: remove highlight spans but preserve structure
          this.removeHighlightSpans(addressElement);
        }
      }
    });
  }

  removeHighlightSpans(element) {
    // Safely remove highlight spans while preserving text content
    const highlights = element.querySelectorAll('.highlight');
    highlights.forEach((highlight) => {
      const parent = highlight.parentNode;
      while (highlight.firstChild) {
        parent.insertBefore(highlight.firstChild, highlight);
      }
      parent.removeChild(highlight);
    });
  }
  clearSearch() {
    // This method now only clears search, preserving filters
    this.clearSearchOnly();

    // If we were in proximity mode, the restoreOriginalOrder method already handled everything
    // Otherwise, apply filters without search to show filtered results
    if (!this.isProximityMode) {
      this.applyAllFilters();
    }

    // Focus the input
    if (this.searchInput) this.searchInput.focus();
  }
  // Public method to set properties (called from main script)
  setProperties(properties) {
    this.properties = properties;
    this.filteredProperties = [...properties];

    // Save original order when properties are first loaded
    if (this.originalOrder.length === 0) {
      this.originalOrder = [...properties];
    }
  }

  // Public method to get filtered properties
  getFilteredProperties() {
    return this.filteredProperties;
  }

  // Public method to enable proximity search integration
  enableProximitySearch() {
    this.proximityEnabled = true;
    if (window.ProximitySearch) {
      // Integration will be handled by proximity-integration.js
      console.log('Proximity search enabled');
    } else {
      console.warn('ProximitySearch class not available');
    }
  }

  // Public method to disable proximity search integration
  disableProximitySearch() {
    this.proximityEnabled = false;
    if (this.proximityIntegration) {
      // Reset to original methods if integration was active
      this.proximityIntegration = null;
    }
  }

  // Public method to check if proximity search is enabled
  isProximitySearchEnabled() {
    return this.proximityEnabled && this.proximityIntegration !== null;
  }

  // Original order management methods
  saveOriginalOrder() {
    // Always save the original order when called
    this.originalOrder = [...this.properties];
    console.log(
      `💾 Saved original order with ${this.originalOrder.length} properties`
    );
  }

  restoreOriginalOrder() {
    if (this.originalOrder.length > 0) {
      console.log('🔄 Starting restoreOriginalOrder...');
      console.log(
        `🔄 Original order has ${this.originalOrder.length} properties`
      );

      this.properties = [...this.originalOrder];

      // Clear any proximity-related data from filtered properties
      this.filteredProperties = [...this.originalOrder];

      // Clear highlighting and restore original text
      const grid = document.getElementById('properties-grid');
      if (grid) {
        const allCards = grid.querySelectorAll('.property-card');
        console.log(
          `🔄 Clearing highlighting from ${allCards.length} cards...`
        );

        allCards.forEach((card) => {
          card.classList.remove('highlighted');

          // Clear any highlighting
          const titleElement = card.querySelector('.property-card-title');
          const addressElement = card.querySelector('.property-card-address');

          if (titleElement && titleElement.dataset.originalText) {
            titleElement.innerHTML = titleElement.dataset.originalText;
          }
          if (addressElement && addressElement.dataset.originalText) {
            addressElement.innerHTML = addressElement.dataset.originalText;
          }
        });
      }

      // Reorder DOM cards back to original order
      this.reorderCardsToOriginalOrder();

      // Hide results count since we're showing all properties
      this.hideResultsCount();

      console.log(
        '🔄 Restored original order - all cards visible and in correct order'
      );
    } else {
      console.warn('⚠️ No original order saved - cannot restore');
    }
  }

  setProximityMode(isProximity, query = '') {
    const wasProximityMode = this.isProximityMode;
    this.isProximityMode = isProximity;

    console.log(
      `🔄 Proximity mode: ${wasProximityMode} → ${isProximity} (query: "${query}")`
    );

    if (isProximity) {
      // Entering proximity mode - save current order if not already saved
      if (!wasProximityMode) {
        this.saveOriginalOrder();
        console.log(
          `💾 Saved original order (${this.originalOrder.length} properties)`
        );
      }
      this.lastProximityQuery = query;
    } else {
      // Exiting proximity mode - restore original order
      if (wasProximityMode) {
        this.restoreOriginalOrder();
        console.log(
          `🔄 Restored original order (${this.properties.length} properties)`
        );
        this.lastProximityQuery = '';
      }
    }
  }

  clearFiltersForProximityChange() {
    // Clear filters when changing proximity searches
    this.clearFiltersOnly();
    console.log('🧹 Cleared filters due to proximity search change');
  }

  // Method to set proximity results with distance sorting
  setProximityResults(results) {
    this.filteredProperties = results;

    // Reorder DOM cards to match the sorted proximity results
    this.reorderCardsByDistance(results);

    this.updateResults();
  }

  // Reorder DOM cards to match the sorted proximity results
  reorderCardsByDistance(sortedResults) {
    const grid = document.getElementById('properties-grid');
    if (!grid || !sortedResults || sortedResults.length === 0) return;

    // Create a map of property ID to its position in the sorted results
    const sortedOrder = new Map();
    sortedResults.forEach((property, index) => {
      sortedOrder.set(String(property.id), index);
    });

    // Get only visible cards (the ones that match the proximity results)
    const visibleCards = Array.from(
      grid.querySelectorAll('.property-card:not(.hidden)')
    );

    console.log(
      `🔄 Reordering ${visibleCards.length} visible cards by distance...`
    );
    console.log(`🔄 Proximity results has ${sortedResults.length} properties`);

    // Sort visible cards based on the sorted results order
    visibleCards.sort((a, b) => {
      const aId = a.dataset.propertyId;
      const bId = b.dataset.propertyId;
      const aIndex = sortedOrder.get(aId);
      const bIndex = sortedOrder.get(bId);

      // If both cards are in the sorted results, order them by their position
      if (aIndex !== undefined && bIndex !== undefined) {
        return aIndex - bIndex;
      }

      // If only one is in sorted results, prioritize the one that is
      if (aIndex !== undefined && bIndex === undefined) {
        return -1;
      }
      if (aIndex === undefined && bIndex !== undefined) {
        return 1;
      }

      // If neither is in sorted results, maintain original order
      return 0;
    });

    // Reorder only the visible DOM elements
    visibleCards.forEach((card) => {
      grid.appendChild(card);
    });

    console.log(
      `🔄 Reordered ${visibleCards.length} visible cards by distance for proximity search`
    );
  }

  // Reorder DOM cards back to their original order
  reorderCardsToOriginalOrder() {
    const grid = document.getElementById('properties-grid');
    if (!grid || !this.originalOrder || this.originalOrder.length === 0) return;

    // Create a map of property ID to its position in the original order
    const originalOrder = new Map();
    this.originalOrder.forEach((property, index) => {
      originalOrder.set(String(property.id), index);
    });

    // Get ALL cards (both visible and hidden)
    const allCards = Array.from(grid.querySelectorAll('.property-card'));

    console.log(
      `🔄 Reordering ${allCards.length} cards back to original order`
    );
    console.log(
      `🔄 Original order has ${this.originalOrder.length} properties`
    );

    // First, make sure all cards are visible
    allCards.forEach((card) => {
      card.classList.remove('hidden');
    });

    // Sort ALL cards based on the original order
    allCards.sort((a, b) => {
      const aId = a.dataset.propertyId;
      const bId = b.dataset.propertyId;
      const aIndex = originalOrder.get(aId);
      const bIndex = originalOrder.get(bId);

      // If both cards are in the original order, order them by their position
      if (aIndex !== undefined && bIndex !== undefined) {
        return aIndex - bIndex;
      }

      // If only one is in original order, prioritize the one that is
      if (aIndex !== undefined && bIndex === undefined) {
        return -1;
      }
      if (aIndex === undefined && bIndex !== undefined) {
        return 1;
      }

      // If neither is in original order, maintain current order
      return 0;
    });

    // Reorder ALL the DOM elements
    allCards.forEach((card) => {
      grid.appendChild(card);
    });

    console.log(`🔄 Reordered ${allCards.length} cards back to original order`);
  }

  // New method to check if a term matches a state name or abbreviation
  isStateMatch(term) {
    term = term.toLowerCase().trim();

    // Check for exact state name or abbreviation match
    for (const [stateName, stateAbbr] of Object.entries(this.stateMap)) {
      // Exact match with state name or abbreviation
      if (stateName === term || stateAbbr.toLowerCase() === term) {
        return { name: stateName, abbr: stateAbbr };
      }

      // Check if term is a sequential substring of state name (like "flor" in "florida")
      if (this.isSequentialSubstring(stateName, term)) {
        return { name: stateName, abbr: stateAbbr };
      }
    }

    // Also check state aliases for matches
    for (const [stateName, aliases] of Object.entries(this.stateAliases)) {
      if (aliases.includes(term)) {
        const stateAbbr = this.stateMap[stateName];
        return { name: stateName, abbr: stateAbbr };
      }
    }

    return null;
  }

  // Helper method to check if a string contains a sequence of characters in order
  isSequentialSubstring(source, query) {
    if (query.length === 0) return false;
    if (query.length > source.length) return false;

    // Special case: if term is just 1-2 characters, it must be the beginning of the state name
    // or match the state abbreviation to avoid too many false positives
    if (query.length <= 2) {
      return (
        source.startsWith(query) ||
        this.stateMap[source]?.toLowerCase().startsWith(query)
      );
    }

    let sourceIndex = 0;
    let queryIndex = 0;

    // Check if query characters appear in sequence in source
    while (sourceIndex < source.length && queryIndex < query.length) {
      if (source[sourceIndex] === query[queryIndex]) {
        queryIndex++;
      }
      sourceIndex++;
    }

    // If we matched all characters in the query, it's a match
    return queryIndex === query.length;
  }

  // Filter handling methods
  handleFilter(filterType, value) {
    this.activeFilters[filterType] = value;
    const filterElement =
      filterType === 'state' ? this.stateFilter : this.statusFilter;
    const filterDropdown = filterElement
      ? filterElement.closest('.filter-dropdown')
      : null;

    if (filterDropdown) {
      if (value) {
        filterDropdown.classList.add('active');
      } else {
        filterDropdown.classList.remove('active');
      }
    }

    // If a filter is becoming active, clear search
    if (value && this.isSearchActive) {
      this.clearSearchOnly();
    }

    this.applyAllFilters();

    // Scroll to first row immediately when filter changes
    setTimeout(() => this.scrollToFirstRow(), 500);
  }

  applyAllFilters() {
    // Start with all properties
    let filtered = [...this.properties];

    // Apply search OR filters (mutually exclusive)
    const searchQuery = this.searchInput?.value?.trim() || '';
    if (searchQuery.length > 0 && this.isSearchActive) {
      // Search is active - apply only search filter
      filtered = filtered.filter((property) =>
        this.matchesProperty(property, searchQuery)
      );
    } else if (this.hasActiveFilters()) {
      // Filters are active - apply only filter criteria
      if (this.activeFilters.state) {
        filtered = filtered.filter((property) =>
          this.matchesState(property, this.activeFilters.state)
        );
      }

      if (this.activeFilters.status) {
        filtered = filtered.filter((property) =>
          this.matchesStatus(property, this.activeFilters.status)
        );
      }
    }

    // Don't override proximity sorting if we're in proximity mode
    if (!this.isProximityMode) {
      this.filteredProperties = filtered;
    } else {
      // In proximity mode, only update if we're not already using proximity results
      if (!this.filteredProperties.some((p) => p.distanceMiles !== undefined)) {
        this.filteredProperties = filtered;
      }
    }

    this.updateResults();

    // Update results count
    if (this.isSearchActive || this.hasActiveFilters()) {
      this.showResultsCount(filtered.length, this.getActiveFilterSummary());
    } else {
      this.hideResultsCount();
    }

    this.toggleNoResults(
      filtered.length === 0 && (this.isSearchActive || this.hasActiveFilters())
    );
  }

  matchesState(property, stateFilter) {
    const address = property.address || '';
    const stateMatch = address.match(/,\s*([A-Z]{2})\s*\d*$/);
    const propertyState = stateMatch ? stateMatch[1] : '';
    return propertyState === stateFilter;
  }

  matchesStatus(property, statusFilter) {
    const availability = property.availability || '';

    // Map statuses for consistency
    const normalizedStatus = availability.toLowerCase();

    switch (statusFilter) {
      case 'Available':
        return normalizedStatus === 'available';
      case 'In Development':
        return normalizedStatus === 'in development';
      case 'Completed':
        return (
          normalizedStatus === 'leased' || normalizedStatus === 'completed'
        );
      default:
        return true;
    }
  }

  populateStateFilter() {
    if (!this.stateFilter || !this.properties.length) return;

    // Extract unique states from properties
    const states = new Set();
    this.properties.forEach((property) => {
      const address = property.address || '';
      const stateMatch = address.match(/,\s*([A-Z]{2})\s*\d*$/);
      if (stateMatch) {
        states.add(stateMatch[1]);
      }
    });

    // Clear existing options except "All States"
    while (this.stateFilter.children.length > 1) {
      this.stateFilter.removeChild(this.stateFilter.lastChild);
    }

    // Add state options in alphabetical order
    Array.from(states)
      .sort()
      .forEach((state) => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        this.stateFilter.appendChild(option);
      });
  }

  hasActiveFilters() {
    return this.activeFilters.state || this.activeFilters.status;
  }

  getActiveFilterSummary() {
    const filters = [];

    // Since search and filters are mutually exclusive, only show the active one
    if (this.isSearchActive && this.searchInput?.value?.trim()) {
      filters.push(`Search: ${this.searchInput.value.trim()}`);
    } else if (this.hasActiveFilters()) {
      if (this.activeFilters.state)
        filters.push(`State: ${this.activeFilters.state}`);
      if (this.activeFilters.status)
        filters.push(`Status: ${this.activeFilters.status}`);
    }

    return filters.join(', ');
  }

  clearFilters() {
    // This method now only clears filters, preserving search
    this.clearFiltersOnly();

    this.applyAllFilters();
  }

  clearAll() {
    // Clear both search and filters completely
    this.clearSearchOnly();
    this.clearFiltersOnly();

    this.applyAllFilters();

    // Focus the input
    if (this.searchInput) this.searchInput.focus();
  }

  clearFiltersOnly() {
    // Clear filters without affecting search
    this.activeFilters.state = '';
    this.activeFilters.status = '';

    if (this.stateFilter) {
      this.stateFilter.value = '';
      const stateDropdown = this.stateFilter.closest('.filter-dropdown');
      if (stateDropdown) {
        stateDropdown.classList.remove('active');
        stateDropdown.classList.add('clearing');
        setTimeout(() => stateDropdown.classList.remove('clearing'), 300);
      }
    }

    if (this.statusFilter) {
      this.statusFilter.value = '';
      const statusDropdown = this.statusFilter.closest('.filter-dropdown');
      if (statusDropdown) {
        statusDropdown.classList.remove('active');
        statusDropdown.classList.add('clearing');
        setTimeout(() => statusDropdown.classList.remove('clearing'), 300);
      }
    }
  }

  clearSearchOnly() {
    // Clear search without affecting filters
    if (!this.searchInput) return;

    // Cancel any pending debounced search immediately
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }

    // Mark search as inactive
    this.isSearchActive = false;

    // Clear the input
    this.searchInput.value = '';

    const searchBox = this.searchInput.closest('.search-box');
    if (searchBox) {
      searchBox.classList.remove('active');
      searchBox.classList.add('clearing');
      setTimeout(() => searchBox.classList.remove('clearing'), 300);
    }

    // Exit proximity mode if we were in it
    if (this.isProximityMode) {
      this.setProximityMode(false);

      // Also reset the proximity integration if it exists
      if (
        window.proximityIntegration &&
        typeof window.proximityIntegration.reset === 'function'
      ) {
        window.proximityIntegration.reset();
      }
    }

    // Clear all highlighting
    this.clearAllHighlighting();
    this.toggleClearButton(false);
  }

  // GSAP animation for focus/blur effects
  animateFocus(element, isFocusing, isFilter = false) {
    if (!element || !window.gsap) return;

    if (isFocusing) {
      // Focus animation: slight scale and lift
      gsap.to(element, {
        scale: 1.02,
        y: -2,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: true,
      });
    } else {
      // Blur animation: return to normal
      gsap.to(element, {
        scale: 1,
        y: 0,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: true,
      });
    }
  }

  // Scroll to center of first row of property cards
  scrollToFirstRow() {
    const hero = document.querySelector('.properties-hero');
    if (!hero) return;

    // Get the hero's position and scroll to it
    const heroRect = hero.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const targetScrollTop = scrollTop + heroRect.top + 175; // 200px offset from top

    // Smooth scroll to the target position
    window.scrollTo({
      top: Math.max(0, targetScrollTop),
      behavior: 'smooth',
    });
  }
}

// Initialize search when script loads
const propertySearch = new PropertySearch();

// Make it globally available
window.propertySearch = propertySearch;

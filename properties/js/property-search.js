// Property Search with Smart Filtering
class PropertySearch {  constructor() {
    this.properties = [];
    this.filteredProperties = [];
    this.searchInput = null;
    this.searchClear = null;
    this.resultsCount = null;    this.debounceTimeout = null;
    this.isSearchActive = false; // Track if search is currently active
    this.searchToken = 0; // Token to prevent stale searches from interfering
    this.noResultsTimeout = null; // Delay "no results" banner to prevent flash
    
    // State and location aliases for smart matching
    this.stateAliases = {
      'texas': ['tx', 'texas', 'lone star state'],
      'oklahoma': ['ok', 'oklahoma', 'sooner state'],
      'florida': ['fl', 'florida', 'sunshine state'],
      'california': ['ca', 'california', 'golden state'],
      'new york': ['ny', 'new york', 'empire state'],
      'georgia': ['ga', 'georgia', 'peach state'],
      'north carolina': ['nc', 'north carolina', 'tar heel state'],
      'tennessee': ['tn', 'tennessee', 'volunteer state'],
      'arizona': ['az', 'arizona', 'grand canyon state'],
      'colorado': ['co', 'colorado', 'centennial state']
    };
    
    // City aliases and common misspellings
    this.cityAliases = {
      'houston': ['houston', 'h-town', 'space city'],
      'dallas': ['dallas', 'big d', 'dfw'],
      'austin': ['austin', 'atx', 'live music capital'],
      'san antonio': ['san antonio', 'sa', 'alamo city'],
      'fort worth': ['fort worth', 'fw', 'cowtown'],
      'oklahoma city': ['oklahoma city', 'okc', 'ok city'],
      'tulsa': ['tulsa', 't-town'],
      'miami': ['miami', 'magic city'],
      'orlando': ['orlando', 'o-town'],
      'atlanta': ['atlanta', 'atl', 'hotlanta'],
      'phoenix': ['phoenix', 'phx', 'valley of the sun'],
      'denver': ['denver', 'mile high city']
    };
    
    this.init();
  }
  
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
    } else {
      this.setupEventListeners();
    }
  }
  
  setupEventListeners() {
    this.searchInput = document.getElementById('property-search');
    this.searchClear = document.getElementById('search-clear');
    this.resultsCount = document.getElementById('search-results-count');
    
    if (!this.searchInput) return;
    
    // Search input events
    this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.clearSearch();
      }
    });
    
    // Clear button event
    if (this.searchClear) {
      this.searchClear.addEventListener('click', () => this.clearSearch());
    }    // Listen for properties loaded event
    document.addEventListener('propertiesLoaded', (e) => {
      // Normalize property IDs to strings to prevent type mismatches
      this.properties = e.detail.properties.map(p => ({
        ...p,
        id: String(p.id)
      }));
      this.filteredProperties = [...this.properties];
    });
  }  handleSearch(query) {
    // Clear existing timeout
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }
    
    // Track if search is becoming active or inactive
    this.isSearchActive = query.trim().length > 0;
    
    // Bump token for this keystroke to prevent stale searches
    const currentToken = ++this.searchToken;
    
    // Notify cache system of search state change
    this.notifySearchStateChange(query);
    
    // Debounce search to improve performance with shorter delay
    this.debounceTimeout = setTimeout(() => {
      this.performSearch(query, currentToken);
    }, 100);
  }performSearch(query, token) {
    // Drop stale searches - this prevents race conditions
    if (token !== this.searchToken) return;
    
    const trimmedQuery = query.trim();
    
    // Reset searchable properties on each search to prevent issues
    this.filteredProperties = [];
    
    // Show/hide clear button
    this.toggleClearButton(trimmedQuery.length > 0);
    
    if (trimmedQuery.length === 0) {
      // Search is being cleared - mark as inactive
      this.isSearchActive = false;
      
      // Reset to all properties
      this.filteredProperties = [...this.properties];
      
      // Clear all highlighting
      this.clearAllHighlighting();
      
      // Update results and UI - only if this search is still current
      if (token === this.searchToken) {
        this.updateResults();
        this.hideResultsCount();
        this.toggleNoResults(false);
      }
      
      return;
    }
    
    // Mark search as active
    this.isSearchActive = true;
    
    // Perform intelligent filtering with fresh property data
    this.filteredProperties = this.properties.filter(property => 
      this.matchesProperty(property, trimmedQuery)
    );
      // Only update UI if this search is still current
    if (token === this.searchToken) {
      this.updateResults();
      this.showResultsCount(this.filteredProperties.length, trimmedQuery);
      // Only show "no results" if this search is current
      this.toggleNoResults(this.filteredProperties.length === 0 && trimmedQuery.length > 0);
    }
  }
  
  matchesProperty(property, query) {
    const normalizedQuery = this.normalizeString(query);
    const queryTerms = normalizedQuery.split(/\s+/).filter(term => term.length > 0);
    
    // Extract searchable text from property
    const searchableText = this.getSearchableText(property);
    
    // Check if all query terms match somewhere in the property data
    return queryTerms.every(term => this.termMatches(searchableText, term));
  }
  
  getSearchableText(property) {
    const texts = [
      property.name || '',
      property.address || '',
      this.extractLocationComponents(property.address || '')
    ];
    
    return texts.join(' ').toLowerCase();
  }
  
  extractLocationComponents(address) {
    // Extract city, state, and other location components
    const components = [];
    
    // Common address patterns
    const patterns = [
      /,\s*([^,]+),?\s+([A-Z]{2})\s*\d*/,  // City, ST ZIP
      /,\s*([^,]+)\s+([A-Z]{2})\s*\d*/,    // City ST ZIP
      /([A-Z]{2})\s*\d*/                    // ST ZIP
    ];
    
    for (const pattern of patterns) {
      const match = address.match(pattern);
      if (match) {
        if (match[1]) components.push(match[1].trim());
        if (match[2]) components.push(match[2].trim());
        break;
      }
    }
    
    return components.join(' ');
  }
  
  termMatches(searchableText, term) {
    // Direct match
    if (searchableText.includes(term)) {
      return true;
    }
    
    // State abbreviation matching
    for (const [stateName, aliases] of Object.entries(this.stateAliases)) {
      if (aliases.includes(term) && aliases.some(alias => searchableText.includes(alias))) {
        return true;
      }
    }
    
    // City alias matching
    for (const [cityName, aliases] of Object.entries(this.cityAliases)) {
      if (aliases.includes(term) && aliases.some(alias => searchableText.includes(alias))) {
        return true;
      }
    }
    
    // Fuzzy matching for typos (Levenshtein distance)
    const words = searchableText.split(/\s+/);
    for (const word of words) {
      if (word.length >= 3 && term.length >= 3) {
        const distance = this.levenshteinDistance(word, term);
        const threshold = Math.floor(Math.max(word.length, term.length) * 0.25);
        if (distance <= threshold) {
          return true;
        }
      }
    }
    
    // Partial matching for longer terms
    if (term.length >= 4) {
      for (const word of words) {
        if (word.includes(term) || term.includes(word)) {
          return true;
        }
      }
    }
    
    return false;
  }
  
  normalizeString(str) {
    return str.toLowerCase()
              .replace(/[^\w\s]/g, ' ')  // Replace punctuation with spaces
              .replace(/\s+/g, ' ')      // Normalize whitespace
              .trim();
  }
  
  levenshteinDistance(str1, str2) {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,     // deletion
          matrix[j - 1][i] + 1,     // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }  updateResults() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    const query        = (this.searchInput?.value || '').trim();
    const visibleIDs   = new Set(this.filteredProperties.map(p => String(p.id)));
    const cards        = grid.querySelectorAll('.property-card');
    const willShow     = [];
    let   anythingShown = false;

    cards.forEach(card => {
      const id = card.dataset.propertyId;      // already a string
      const shouldBeVisible = visibleIDs.has(id);

      if (shouldBeVisible) {
        anythingShown = true;
        if (card.classList.contains('hidden')) {
          card.classList.remove('hidden');
          willShow.push(card);                 // animate only cards that just became visible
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
          const property = this.filteredProperties.find(p => String(p.id) === id);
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
    const queryTerms = this.normalizeString(query).split(/\s+/).filter(term => term.length > 0);
    
    const titleElement = card.querySelector('.property-card-title');
    const addressElement = card.querySelector('.property-card-address');
    
    if (titleElement) {
      // Store original text if not already stored
      if (!titleElement.dataset.originalText) {
        titleElement.dataset.originalText = titleElement.innerHTML;
      }
      titleElement.innerHTML = this.highlightText(property.name || '', queryTerms);
    }
    
    if (addressElement) {
      // Store original text if not already stored
      if (!addressElement.dataset.originalText) {
        addressElement.dataset.originalText = addressElement.innerHTML;
      }
      addressElement.innerHTML = this.highlightText(property.address || '', queryTerms);
    }
    
    card.classList.add('highlighted');
  }  highlightText(text, queryTerms) {
    if (!text || !queryTerms || queryTerms.length === 0) {
      return text;
    }
    
    // Filter terms that are meaningful for highlighting
    const validTerms = queryTerms
      .filter(term => term.length >= 2)
      .sort((a, b) => b.length - a.length); // Longest first to avoid nested issues
    
    if (validTerms.length === 0) {
      return text;
    }
    
    let result = text;
    
    // Process each term with safer approach to avoid malformed HTML
    validTerms.forEach(term => {
      const escapedTerm = this.escapeRegex(term);
      
      // Split text by existing HTML tags to avoid nested highlighting
      const parts = result.split(/(<[^>]*>)/);
      
      for (let i = 0; i < parts.length; i += 2) { // Only process text parts (even indices)
        const textPart = parts[i];
        if (textPart && !textPart.includes('<')) {
          // Simple case-insensitive replacement for text-only parts
          const regex = new RegExp(`(${escapedTerm})`, 'gi');
          parts[i] = textPart.replace(regex, '<span class="highlight">$1</span>');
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
      ease: 'power2.out'
    });
  }
    toggleNoResults(show) {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;
    
    if (this.noResultsTimeout) clearTimeout(this.noResultsTimeout);
    
    if (show) {
      // delay just one animation frame (16 ms)
      this.noResultsTimeout = setTimeout(() => this._toggleNoResultsDom(true), 16);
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
          ease: 'power2.out'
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
    const text = count === total 
      ? `Showing all ${total} properties`
      : `Found ${count} of ${total} properties`;
    
    this.resultsCount.textContent = text;
    this.resultsCount.classList.add('visible');
  }
  
  hideResultsCount() {
    if (!this.resultsCount) return;
    this.resultsCount.classList.remove('visible');
  }  clearAllHighlighting() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;
    
    const allCards = grid.querySelectorAll('.property-card');
    allCards.forEach(card => {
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
    highlights.forEach(highlight => {
      const parent = highlight.parentNode;
      while (highlight.firstChild) {
        parent.insertBefore(highlight.firstChild, highlight);
      }
      parent.removeChild(highlight);
    });
  }  clearSearch() {
    if (!this.searchInput) return;
    
    // Cancel any pending debounced search immediately
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }
    
    // Mark search as inactive
    this.isSearchActive = false;
    
    // Clear the input
    this.searchInput.value = '';
    
    // Show everything right away without going through debounce pipeline
    this.filteredProperties = [...this.properties];
    this.clearAllHighlighting();
    this.toggleClearButton(false);
    this.hideResultsCount();
    this.toggleNoResults(false);
    this.updateResults();
    
    // Focus the input
    this.searchInput.focus();
  }  
  // Public method to set properties (called from main script)
  setProperties(properties) {
    this.properties = properties;
    this.filteredProperties = [...properties];
  }
  
  // Public method to get filtered properties
  getFilteredProperties() {
    return this.filteredProperties;
  }
  
  notifySearchStateChange(query) {
    // Notify the cache system of search state changes
    const searchData = {
      query: query,
      isActive: query.trim().length > 0,
      timestamp: Date.now()
    };
    
    const event = new CustomEvent('searchStateChanged', {
      detail: searchData
    });
    document.dispatchEvent(event);
  }
}

// Initialize search when script loads
const propertySearch = new PropertySearch();

// Make it globally available
window.propertySearch = propertySearch;

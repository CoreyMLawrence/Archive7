// Proximity-based Property Search
// Handles location-based filtering and sorting of properties by distance

class ProximitySearch {
  constructor() {
    this.defaultRadiusKm = 80; // 50 miles in kilometers
    this.geocodingCache = new Map(); // Cache geocoding results to reduce API calls
    this.useMockDataOnly = false; // Set to true to skip API calls entirely
    this.rateLimitDelay = 1000; // 1 second delay between API calls
    this.lastApiCall = 0; // Track last API call time
    this.pendingRequests = new Map(); // Track pending requests to avoid duplicates
    this.maxRetries = 2; // Maximum retry attempts for failed API calls
  }

  /**
   * Get the mock coordinates object (extracted for reusability)
   * @returns {Object} - Mock coordinates object
   */
  getMockCoordinates() {
    return {
      // Oklahoma
      'oklahoma city': { lat: 35.4676, lng: -97.5164 },
      'oklahoma city, ok': { lat: 35.4676, lng: -97.5164 },
      okc: { lat: 35.4676, lng: -97.5164 },
      oklahoma: { lat: 35.4676, lng: -97.5164 },
      edmond: { lat: 35.6528, lng: -97.4781 },
      'edmond, ok': { lat: 35.6528, lng: -97.4781 },
      tulsa: { lat: 36.154, lng: -95.9928 },
      'tulsa, ok': { lat: 36.154, lng: -95.9928 },
      'broken arrow': { lat: 36.0526, lng: -95.7908 },
      'broken arrow, ok': { lat: 36.0526, lng: -95.7908 },
      bartlesville: { lat: 36.7473, lng: -95.9808 },
      'bartlesville, ok': { lat: 36.7473, lng: -95.9808 },
      weatherford: { lat: 35.5267, lng: -98.707 },
      'weatherford, ok': { lat: 35.5267, lng: -98.707 },
      yukon: { lat: 35.5067, lng: -97.7626 },
      'yukon, ok': { lat: 35.5067, lng: -97.7626 },
      norman: { lat: 35.2226, lng: -97.4395 },
      'norman, ok': { lat: 35.2226, lng: -97.4395 },
      mustang: { lat: 35.3842, lng: -97.7245 },
      'mustang, ok': { lat: 35.3842, lng: -97.7245 },
      'pea ridge': { lat: 36.4531, lng: -94.1152 },
      'pea ridge, ar': { lat: 36.4531, lng: -94.1152 },
      // Texas
      dallas: { lat: 32.7767, lng: -96.797 },
      'dallas, tx': { lat: 32.7767, lng: -96.797 },
      dal: { lat: 32.7767, lng: -96.797 },
      irving: { lat: 32.814, lng: -96.9489 },
      'irving, tx': { lat: 32.814, lng: -96.9489 },
      'fort worth': { lat: 32.7555, lng: -97.3308 },
      'fort worth, tx': { lat: 32.7555, lng: -97.3308 },
      arlington: { lat: 32.7357, lng: -97.1081 },
      'arlington, tx': { lat: 32.7357, lng: -97.1081 },
      plano: { lat: 33.0198, lng: -96.6989 },
      'plano, tx': { lat: 33.0198, lng: -96.6989 },
      garland: { lat: 32.9126, lng: -96.6389 },
      'garland, tx': { lat: 32.9126, lng: -96.6389 },
      celina: { lat: 33.3243, lng: -96.7844 },
      'celina, tx': { lat: 33.3243, lng: -96.7844 },
      mckinney: { lat: 33.1972, lng: -96.6398 },
      'mckinney, tx': { lat: 33.1972, lng: -96.6398 },
      prosper: { lat: 33.2396, lng: -96.8367 },
      'prosper, tx': { lat: 33.2396, lng: -96.8367 },
      sherman: { lat: 33.6357, lng: -96.6089 },
      'sherman, tx': { lat: 33.6357, lng: -96.6089 },
      roanoke: { lat: 33.004, lng: -97.225 },
      'roanoke, tx': { lat: 33.004, lng: -97.225 },
      watauga: { lat: 32.869, lng: -97.2545 },
      'watauga, tx': { lat: 32.869, lng: -97.2545 },
      mansfield: { lat: 32.5632, lng: -97.1417 },
      'mansfield, tx': { lat: 32.5632, lng: -97.1417 },
      haslet: { lat: 32.9746, lng: -97.3478 },
      'haslet, tx': { lat: 32.9746, lng: -97.3478 },
      cypress: { lat: 29.9691, lng: -95.6972 },
      'cypress, tx': { lat: 29.9691, lng: -95.6972 },
      spring: { lat: 30.0799, lng: -95.4172 },
      'spring, tx': { lat: 30.0799, lng: -95.4172 },
      humble: { lat: 29.9988, lng: -95.2622 },
      'humble, tx': { lat: 29.9988, lng: -95.2622 },
      fate: { lat: 32.9412, lng: -96.3786 },
      'fate, tx': { lat: 32.9412, lng: -96.3786 },
      northlake: { lat: 33.1273, lng: -97.2556 },
      'northlake, tx': { lat: 33.1273, lng: -97.2556 },
      kyle: { lat: 29.9891, lng: -97.8772 },
      'kyle, tx': { lat: 29.9891, lng: -97.8772 },
      'new braunfels': { lat: 29.703, lng: -98.1245 },
      'new braunfels, tx': { lat: 29.703, lng: -98.1245 },
      'san antonio': { lat: 29.4241, lng: -98.4936 },
      'san antonio, tx': { lat: 29.4241, lng: -98.4936 },
      waco: { lat: 31.5493, lng: -97.1467 },
      'waco, tx': { lat: 31.5493, lng: -97.1467 },
      atx: { lat: 30.2672, lng: -97.7431 },
      austin: { lat: 30.2672, lng: -97.7431 },
      houston: { lat: 29.7604, lng: -95.3698 },
      hou: { lat: 29.7604, lng: -95.3698 },
      // Florida
      tallahassee: { lat: 30.4383, lng: -84.2807 },
      'tallahassee, fl': { lat: 30.4383, lng: -84.2807 },
      jacksonville: { lat: 30.3322, lng: -81.6557 },
      'jacksonville, fl': { lat: 30.3322, lng: -81.6557 },
      freeport: { lat: 30.5077, lng: -86.1363 },
      'freeport, fl': { lat: 30.5077, lng: -86.1363 },
      'panama city beach': { lat: 30.1766, lng: -85.8055 },
      'panama city beach, fl': { lat: 30.1766, lng: -85.8055 },
      palmetto: { lat: 27.5214, lng: -82.5723 },
      'palmetto, fl': { lat: 27.5214, lng: -82.5723 },
      ocala: { lat: 29.1872, lng: -82.1401 },
      'ocala, fl': { lat: 29.1872, lng: -82.1401 },
      'odessa, fl': { lat: 28.1936, lng: -82.5918 },
      'odessa fl': { lat: 28.1936, lng: -82.5918 },
      riverview: { lat: 27.8661, lng: -82.3265 },
      'riverview, fl': { lat: 27.8661, lng: -82.3265 },
      'st. petersburg': { lat: 27.7676, lng: -82.6403 },
      'st. petersburg, fl': { lat: 27.7676, lng: -82.6403 },
      venice: { lat: 27.0998, lng: -82.4543 },
      'venice, fl': { lat: 27.0998, lng: -82.4543 },
      'new port richey': { lat: 28.2442, lng: -82.7193 },
      'new port richey, fl': { lat: 28.2442, lng: -82.7193 },

      // Arizona
      peoria: { lat: 33.5806, lng: -112.2374 },
      'peoria, az': { lat: 33.5806, lng: -112.2374 },
      springdale: { lat: 36.1867, lng: -94.1288 },
      'springdale, ar': { lat: 36.1867, lng: -94.1288 },

      // Alabama
      huntsville: { lat: 34.7304, lng: -86.5861 },
      'huntsville, al': { lat: 34.7304, lng: -86.5861 },

      // Tennessee
      'mt. juliet': { lat: 36.2003, lng: -86.5186 },
      'mt juliet': { lat: 36.2003, lng: -86.5186 },
      'mt. juliet, tn': { lat: 36.2003, lng: -86.5186 },
      'mt juliet, tn': { lat: 36.2003, lng: -86.5186 },

      // Major Metros (for broader search)
      'dallas-fort worth': { lat: 32.7767, lng: -96.797 },
      dfw: { lat: 32.7767, lng: -96.797 },
      houston: { lat: 29.7604, lng: -95.3698 },
      austin: { lat: 30.2672, lng: -97.7431 },
      'san antonio': { lat: 29.4241, lng: -98.4936 },
      oklahoma: { lat: 35.4676, lng: -97.5164 },
      texas: { lat: 31.9686, lng: -99.9018 },
      florida: { lat: 27.9944, lng: -81.7603 },
      arizona: { lat: 34.0489, lng: -111.0937 },
      alabama: { lat: 32.3182, lng: -86.9023 },
      tennessee: { lat: 35.5175, lng: -86.5804 },
      arkansas: { lat: 34.7465, lng: -92.2896 },
    };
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

  /**
   * Find the best fuzzy match for a query
   * @param {string} query - Search query
   * @param {Object} coordinates - Mock coordinates object
   * @returns {Object|null} - Best match coordinates or null
   */
  findFuzzyMatch(query, coordinates) {
    const normalizedQuery = query.toLowerCase().trim();
    let bestMatch = null;
    let bestDistance = Infinity;
    const maxDistance = Math.max(3, Math.floor(normalizedQuery.length * 0.3)); // Allow 30% error

    for (const [key, coords] of Object.entries(coordinates)) {
      const distance = this.levenshteinDistance(normalizedQuery, key);
      if (distance < bestDistance && distance <= maxDistance) {
        bestDistance = distance;
        bestMatch = coords;
      }
    }

    return bestMatch;
  }

  /**
   * Rate limit API calls to prevent overwhelming external services
   * @returns {Promise} - Promise that resolves after rate limit delay
   */
  async rateLimit() {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastApiCall;

    if (timeSinceLastCall < this.rateLimitDelay) {
      const delay = this.rateLimitDelay - timeSinceLastCall;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    this.lastApiCall = Date.now();
  }

  /**
   * Retry wrapper for API calls with exponential backoff
   * @param {Function} apiCall - Function that returns a promise
   * @param {number} retries - Number of retries remaining
   * @returns {Promise} - Promise that resolves with API result
   */
  async retryApiCall(apiCall, retries = this.maxRetries) {
    try {
      return await apiCall();
    } catch (error) {
      if (retries > 0) {
        const delay = (this.maxRetries - retries + 1) * 1000; // Exponential backoff
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.retryApiCall(apiCall, retries - 1);
      }
      throw error;
    }
  }

  /**
   * Geocode an address string to get latitude and longitude coordinates
   * @param {string} address - The address or location to geocode
   * @returns {Promise<{lat: number, lng: number}|null>} - Coordinates or null if failed
   */
  async geocodeAddress(address) {
    if (!address || !address.trim()) {
      return null;
    }

    const normalizedAddress = address.trim().toLowerCase();

    // Check cache first
    if (this.geocodingCache.has(normalizedAddress)) {
      return this.geocodingCache.get(normalizedAddress);
    }

    // Check for pending request to avoid duplicate calls
    if (this.pendingRequests.has(normalizedAddress)) {
      return this.pendingRequests.get(normalizedAddress);
    }

    // Create pending request promise
    const pendingPromise = this.performGeocoding(normalizedAddress);
    this.pendingRequests.set(normalizedAddress, pendingPromise);

    try {
      const result = await pendingPromise;
      this.pendingRequests.delete(normalizedAddress);
      return result;
    } catch (error) {
      this.pendingRequests.delete(normalizedAddress);
      throw error;
    }
  }

  /**
   * Perform the actual geocoding with all fallback strategies
   * @param {string} normalizedAddress - Normalized address string
   * @returns {Promise<{lat: number, lng: number}|null>} - Coordinates or null
   */
  async performGeocoding(normalizedAddress) {
    const mockCoordinates = this.getMockCoordinates();

    // Try exact mock coordinates first
    if (mockCoordinates[normalizedAddress]) {
      const coords = mockCoordinates[normalizedAddress];
      this.geocodingCache.set(normalizedAddress, coords);
      this.persistCache();
      return coords;
    }

    // Try fuzzy matching with mock coordinates
    const fuzzyMatch = this.findFuzzyMatch(normalizedAddress, mockCoordinates);
    if (fuzzyMatch) {
      this.geocodingCache.set(normalizedAddress, fuzzyMatch);
      this.persistCache();
      return fuzzyMatch;
    }

    // Try variations of the address
    const variations = this.generateAddressVariations(normalizedAddress);
    for (const variation of variations) {
      if (mockCoordinates[variation]) {
        const coords = mockCoordinates[variation];
        this.geocodingCache.set(normalizedAddress, coords);
        this.persistCache();
        return coords;
      }
    }

    // If mock data only is enabled, return null
    if (this.useMockDataOnly) {
      this.geocodingCache.set(normalizedAddress, null);
      this.persistCache();
      return null;
    }

    // Try external APIs with rate limiting
    await this.rateLimit();

    // Try Nominatim with retry logic
    try {
      const coords = await this.retryApiCall(() =>
        this.geocodeWithNominatim(normalizedAddress)
      );
      if (coords) {
        this.geocodingCache.set(normalizedAddress, coords);
        this.persistCache();
        return coords;
      }
    } catch (error) {
      console.warn('Nominatim geocoding failed:', error.message);
    }

    // Try Geoapify with retry logic (if API key is available)
    try {
      const coords = await this.retryApiCall(() =>
        this.geocodeWithGeoapify(normalizedAddress)
      );
      if (coords) {
        this.geocodingCache.set(normalizedAddress, coords);
        this.persistCache();
        return coords;
      }
    } catch (error) {
      console.warn('Geoapify geocoding failed:', error.message);
    }

    // Fallback: return null
    this.geocodingCache.set(normalizedAddress, null);
    this.persistCache();
    return null;
  }

  /**
   * Generate variations of an address for better matching
   * @param {string} address - Original address
   * @returns {Array<string>} - Array of address variations
   */
  generateAddressVariations(address) {
    const variations = [];

    // Remove common punctuation and normalize
    const clean = address.replace(/[.,]/g, '').replace(/\s+/g, ' ').trim();
    variations.push(clean);

    // Split by comma and try different combinations
    const parts = address.split(',');
    if (parts.length > 1) {
      // Try just the first part (city)
      variations.push(parts[0].trim());

      // Try city + state
      if (parts.length >= 2) {
        const city = parts[0].trim();
        const state = parts[1].trim();
        variations.push(`${city}, ${state}`);
      }
    }

    // Try without spaces
    variations.push(address.replace(/\s+/g, ''));

    // Try common abbreviations
    const abbreviations = {
      texas: 'tx',
      oklahoma: 'ok',
      florida: 'fl',
      arizona: 'az',
      alabama: 'al',
      tennessee: 'tn',
      arkansas: 'ar',
    };

    for (const [full, abbr] of Object.entries(abbreviations)) {
      if (address.includes(full)) {
        variations.push(address.replace(full, abbr));
      }
    }

    // Handle common typos and partial state names
    const stateTypos = {
      texa: 'texas',
      okla: 'oklahoma',
      flor: 'florida',
      ariz: 'arizona',
      alab: 'alabama',
      tenn: 'tennessee',
      arka: 'arkansas',
    };

    for (const [typo, correct] of Object.entries(stateTypos)) {
      if (address.includes(typo)) {
        variations.push(address.replace(typo, correct));
      }
    }

    // Try adding missing 's' to common state abbreviations
    const partialStates = [
      'texa',
      'okla',
      'flor',
      'ariz',
      'alab',
      'tenn',
      'arka',
    ];
    for (const partial of partialStates) {
      if (address.includes(partial)) {
        const fullState = partial + 's';
        variations.push(address.replace(partial, fullState));
      }
    }

    return [...new Set(variations)]; // Remove duplicates
  }

  // Free geocoding using Nominatim (OpenStreetMap)
  async geocodeWithNominatim(address) {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'YourAppName/1.0 (your@email.com)' },
    });
    if (!resp.ok) throw new Error('Nominatim error');
    const data = await resp.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
    return null;
  }

  // Free geocoding using Geoapify (requires API key, but can be left blank for fallback)
  async geocodeWithGeoapify(address) {
    const apiKey = '';
    if (!apiKey) return null;
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${apiKey}&limit=1`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Geoapify error');
    const data = await resp.json();
    if (data && data.features && data.features.length > 0) {
      const feat = data.features[0];
      return {
        lat: feat.geometry.coordinates[1],
        lng: feat.geometry.coordinates[0],
      };
    }
    return null;
  }

  /**
   * Calculate the distance between two points using the Haversine formula
   * @param {number} lat1 - Latitude of first point
   * @param {number} lng1 - Longitude of first point
   * @param {number} lat2 - Latitude of second point
   * @param {number} lng2 - Longitude of second point
   * @returns {number} - Distance in kilometers
   */
  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Convert degrees to radians
   * @param {number} deg - Degrees
   * @returns {number} - Radians
   */
  deg2rad(deg) {
    return deg * (Math.PI / 180);
  }

  /**
   * Convert kilometers to miles
   * @param {number} km - Distance in kilometers
   * @returns {number} - Distance in miles
   */
  kmToMiles(km) {
    return km * 0.621371;
  }

  /**
   * Convert miles to kilometers
   * @param {number} miles - Distance in miles
   * @returns {number} - Distance in kilometers
   */
  milesToKm(miles) {
    return miles * 1.60934;
  }

  /**
   * Filter and sort properties by proximity to a location
   * @param {Array} properties - Array of property objects with lat/lng coordinates
   * @param {string} searchLocation - Location string to search near
   * @param {number} radiusMiles - Search radius in miles (default: 50)
   * @returns {Promise<Array>} - Filtered and sorted properties with distance info
   */
  async filterByProximity(properties, searchLocation, radiusMiles = 50) {
    if (!searchLocation || !properties || properties.length === 0) {
      return properties;
    }

    try {
      // Get coordinates for the search location
      const userLocation = await this.geocodeAddress(searchLocation);

      if (!userLocation) {
        console.warn('Could not geocode location:', searchLocation);
        // Try to provide helpful feedback for common issues
        const suggestions = this.getLocationSuggestions(searchLocation);
        if (suggestions.length > 0) {
          console.log('Did you mean one of these?', suggestions);
        }
        return properties; // Return unfiltered if geocoding fails
      }

      return this.filterByProximityWithCoords(
        properties,
        userLocation,
        radiusMiles
      );
    } catch (error) {
      console.error('Error in proximity filtering:', error);
      return properties; // Return unfiltered properties on error
    }
  }

  /**
   * Get location suggestions for failed geocoding attempts
   * @param {string} failedQuery - The query that failed
   * @returns {Array<string>} - Array of suggested locations
   */
  getLocationSuggestions(failedQuery) {
    const normalizedQuery = failedQuery.toLowerCase().trim();
    const mockCoordinates = this.getMockCoordinates();
    const suggestions = [];

    // Find similar locations using fuzzy matching
    for (const [location, coords] of Object.entries(mockCoordinates)) {
      const distance = this.levenshteinDistance(normalizedQuery, location);
      if (distance <= 3 && distance > 0) {
        // Close but not exact matches
        suggestions.push(location);
      }
    }

    // Sort by similarity (closest first)
    suggestions.sort((a, b) => {
      const distA = this.levenshteinDistance(normalizedQuery, a);
      const distB = this.levenshteinDistance(normalizedQuery, b);
      return distA - distB;
    });

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }

  /**
   * Filter and sort properties by proximity using pre-cached coordinates
   * @param {Array} properties - Array of property objects with lat/lng coordinates
   * @param {Object} userLocation - Pre-cached coordinates {lat, lng}
   * @param {number} radiusMiles - Search radius in miles (default: 50)
   * @returns {Promise<Array>} - Filtered and sorted properties with distance info
   */
  async filterByProximityWithCoords(
    properties,
    userLocation,
    radiusMiles = 50
  ) {
    if (!userLocation || !properties || properties.length === 0) {
      return properties;
    }

    try {
      const radiusKm = this.milesToKm(radiusMiles);

      // Calculate distances and filter properties
      const propertiesWithDistance = properties
        .map((property) => {
          // Check if property has coordinates
          if (!property.lat || !property.lng) {
            console.warn(
              'Property missing coordinates:',
              property.name || property.id
            );
            return {
              ...property,
              distanceKm: Infinity,
              distanceMiles: Infinity,
            };
          }

          const distanceKm = this.haversineDistance(
            userLocation.lat,
            userLocation.lng,
            parseFloat(property.lat),
            parseFloat(property.lng)
          );

          return {
            ...property,
            distanceKm: distanceKm,
            distanceMiles: this.kmToMiles(distanceKm),
            searchLocation: userLocation, // Store the search location for reference
          };
        })
        .filter((property) => property.distanceKm <= radiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm);

      return propertiesWithDistance;
    } catch (error) {
      console.error('Error in proximity filtering with coords:', error);
      return properties; // Return unfiltered properties on error
    }
  }

  /**
   * Format distance for display
   * @param {number} distanceMiles - Distance in miles
   * @returns {string} - Formatted distance string
   */
  formatDistance(distanceMiles) {
    if (distanceMiles < 1) {
      return `${(distanceMiles * 5280).toFixed(0)} ft`;
    } else if (distanceMiles < 10) {
      return `${distanceMiles.toFixed(1)} mi`;
    } else {
      return `${Math.round(distanceMiles)} mi`;
    }
  }

  /**
   * Check if a search query appears to be a location (city, state, address)
   * This is a heuristic to determine when to use proximity search vs text search
   * @param {string} query - Search query
   * @returns {boolean} - True if query appears to be a location
   */
  isLocationQuery(query) {
    if (!query || query.trim().length < 2) {
      return false;
    }

    const normalizedQuery = query.toLowerCase().trim();

    // Common location indicators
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

    // State abbreviations pattern
    const statePattern = /\b[A-Z]{2}\b/;

    // ZIP code pattern
    const zipPattern = /\b\d{5}(-\d{4})?\b/;

    // Check for common location patterns or multi-word queries
    if (
      locationKeywords.some((keyword) => normalizedQuery.includes(keyword)) ||
      statePattern.test(query) ||
      zipPattern.test(query) ||
      normalizedQuery.split(' ').length >= 2
    ) {
      return true;
    }

    // If the query is a single word, check if it matches or is similar to a known location
    const mockCoordinates = this.getMockCoordinates();
    if (normalizedQuery.indexOf(' ') === -1) {
      // Exact match
      if (mockCoordinates[normalizedQuery]) {
        return true;
      }

      // Fuzzy match for single words - but be more conservative
      const fuzzyMatch = this.findFuzzyMatch(normalizedQuery, mockCoordinates);
      if (fuzzyMatch) {
        // Only return true if the match is very close (high confidence)
        const distance = this.levenshteinDistance(
          normalizedQuery,
          Object.keys(mockCoordinates).find(
            (key) => mockCoordinates[key] === fuzzyMatch
          )
        );
        return distance <= 1; // Only exact or 1-character difference
      }
    }

    return false;
  }

  /**
   * Debounce function to prevent rapid successive calls
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} - Debounced function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Set rate limiting delay
   * @param {number} delayMs - Delay in milliseconds between API calls
   */
  setRateLimitDelay(delayMs) {
    this.rateLimitDelay = delayMs;
  }

  /**
   * Set maximum retry attempts
   * @param {number} maxRetries - Maximum number of retry attempts
   */
  setMaxRetries(maxRetries) {
    this.maxRetries = maxRetries;
  }

  /**
   * Enable or disable mock data only mode
   * @param {boolean} mockOnly - Whether to use only mock data
   */
  setMockDataOnly(mockOnly) {
    this.useMockDataOnly = mockOnly;
  }

  /**
   * Clear the geocoding cache
   */
  clearCache() {
    this.geocodingCache.clear();
    this.clearPersistedCache();
  }

  /**
   * Clear persisted geocoding cache from sessionStorage
   */
  clearPersistedCache() {
    try {
      sessionStorage.removeItem('proximity-geocoding-cache');
    } catch (error) {
      console.warn('Failed to clear persisted geocoding cache:', error);
    }
  }

  /**
   * Get cache statistics
   * @returns {object} - Cache statistics
   */
  getCacheStats() {
    return {
      size: this.geocodingCache.size,
      entries: Array.from(this.geocodingCache.keys()),
    };
  }

  /**
   * Persist geocoding cache to sessionStorage
   */
  persistCache() {
    try {
      const cacheData = Array.from(this.geocodingCache.entries());
      sessionStorage.setItem(
        'proximity-geocoding-cache',
        JSON.stringify(cacheData)
      );
    } catch (error) {
      console.warn('Failed to persist geocoding cache:', error);
    }
  }

  /**
   * Restore geocoding cache from sessionStorage
   */
  restoreCache() {
    try {
      const cached = sessionStorage.getItem('proximity-geocoding-cache');
      if (cached) {
        const cacheData = JSON.parse(cached);
        this.geocodingCache = new Map(cacheData);
        console.log(
          `Restored ${this.geocodingCache.size} geocoding cache entries from sessionStorage`
        );
      }
    } catch (error) {
      console.warn('Failed to restore geocoding cache:', error);
    }
  }

  /**
   * Set the Google Maps API key
   * @param {string} apiKey - Google Maps API key
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  /**
   * Set the default search radius
   * @param {number} radiusMiles - Default radius in miles
   */
  setDefaultRadius(radiusMiles) {
    this.defaultRadiusKm = this.milesToKm(radiusMiles);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProximitySearch;
} else {
  // Make available globally
  window.ProximitySearch = ProximitySearch;
}

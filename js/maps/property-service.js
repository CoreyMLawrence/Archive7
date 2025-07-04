/**
 * @fileoverview Services for fetching and processing property data.
 * Enhanced with centralized property management to ensure consistency
 * between map markers, popups, and modal displays.
 */

// Add mock data as a fallback
const FALLBACK_PROPERTIES = [
  {
    type: 'Commercial Office',
    address: '123 Main St, Dallas, TX 75201',
    availability: 'Available',
    size: '25,000 sq ft',
    year_built: '2018',
  },
  {
    type: 'Retail Space',
    address: '456 Commerce Ave, Houston, TX 77002',
    availability: 'completed',
    size: '12,000 sq ft',
    year_built: '2020',
  },
  {
    type: 'Mixed-Use Development',
    address: '789 Growth Blvd, Austin, TX 78701',
    availability: 'Coming Soon',
    lot_size: '3.5 acres',
  },
  {
    type: 'Medical Office Building',
    address: '555 Healthcare Dr, San Antonio, TX 78229',
    availability: 'Available',
    size: '18,500 sq ft',
    year_built: '2019',
  },
  {
    type: 'Dental Clinic',
    address: '2100 Memorial Blvd, Oklahoma City, OK 73134',
    availability: 'completed',
    size: '6,200 sq ft',
    year_built: '2021',
  },
  {
    type: 'Wellness Center',
    address: '8200 Perimeter Park, Jacksonville, FL 32216',
    availability: 'Coming Soon',
    lot_size: '1.2 acres',
  },
];

/**
 * Centralized property data manager - singleton
 * Ensures consistent property data across all UI components
 */
class PropertyManager {
  constructor() {
    this._properties = [];
    this._activeProperty = null;
    this._activePropertyListeners = [];
    this._propertyListeners = [];
    this._isInitialized = false;
  }

  /**
   * Initializes the property manager with data
   * @returns {Promise<Array>} The loaded properties
   */
  async initialize() {
    if (this._isInitialized) {
      return this._properties;
    }

    this._properties = await fetchAndProcessPropertyData();
    this._isInitialized = true;
    this._notifyPropertyListeners();
    return this._properties;
  }

  /**
   * Get all properties
   * @returns {Array<Object>} All properties
   */
  getProperties() {
    return this._properties;
  }

  /**
   * Find a property by ID or name
   * @param {string} idOrName - The property ID or name to find
   * @returns {Object|null} The found property or null
   */
  findProperty(idOrName) {
    if (!idOrName) return null;

    return (
      this._properties.find(
        (prop) => prop.id === idOrName || prop.name === idOrName
      ) || null
    );
  }

  /**
   * Find a property by position coordinates (approximate match)
   * @param {{lat: number, lng: number}} position - The position coordinates
   * @returns {Object|null} The found property or null
   */
  findPropertyByPosition(position) {
    if (!position || !position.lat || !position.lng) return null;

    // Find a property with approximately the same position (within small delta)
    const POSITION_DELTA = 0.0001; // Small difference for floating point comparison

    return (
      this._properties.find(
        (prop) =>
          Math.abs(prop.position.lat - position.lat) < POSITION_DELTA &&
          Math.abs(prop.position.lng - position.lng) < POSITION_DELTA
      ) || null
    );
  }

  /**
   * Sets the active property and notifies listeners
   * @param {Object|string} propertyOrId - The property object or property ID/name
   */
  setActiveProperty(propertyOrId) {
    if (!propertyOrId) {
      this._activeProperty = null;
    } else if (typeof propertyOrId === 'string') {
      this._activeProperty = this.findProperty(propertyOrId);
    } else {
      // Ensure we're using a reference to a property from our master list
      // rather than a possibly stale copy
      const foundProp = this.findProperty(propertyOrId.id || propertyOrId.name);
      this._activeProperty = foundProp || propertyOrId;
    }

    this._notifyActivePropertyListeners();
  }

  /**
   * Gets the currently active property
   * @returns {Object|null} The active property or null
   */
  getActiveProperty() {
    return this._activeProperty;
  }

  /**
   * Gets a property by its ID
   * @param {string} propertyId - The property ID to search for
   * @returns {Object|null} The property object or null if not found
   */
  getPropertyById(propertyId) {
    return (
      this._properties.find(
        (property) => property.id === propertyId || property.slug === propertyId
      ) || null
    );
  }

  /**
   * Subscribe to changes in the active property
   * @param {Function} listener - Callback that receives active property
   * @returns {Function} Unsubscribe function
   */
  subscribeToActiveProperty(listener) {
    this._activePropertyListeners.push(listener);

    // Immediately notify with current value
    if (this._activeProperty) {
      listener(this._activeProperty);
    }

    // Return unsubscribe function
    return () => {
      this._activePropertyListeners = this._activePropertyListeners.filter(
        (l) => l !== listener
      );
    };
  }

  /**
   * Subscribe to changes in the property list
   * @param {Function} listener - Callback that receives properties array
   * @returns {Function} Unsubscribe function
   */
  subscribeToProperties(listener) {
    this._propertyListeners.push(listener);

    // Immediately notify with current values
    if (this._properties.length > 0) {
      listener(this._properties);
    }

    // Return unsubscribe function
    return () => {
      this._propertyListeners = this._propertyListeners.filter(
        (l) => l !== listener
      );
    };
  }

  /**
   * Notify all active property listeners
   * @private
   */
  _notifyActivePropertyListeners() {
    this._activePropertyListeners.forEach((listener) => {
      listener(this._activeProperty);
    });
  }

  /**
   * Notify all property list listeners
   * @private
   */
  _notifyPropertyListeners() {
    this._propertyListeners.forEach((listener) => {
      listener(this._properties);
    });
  }
}

// Create and export singleton instance
export const propertyManager = new PropertyManager();

/**
 * Fetches property data from JSON file and processes it.
 * @returns {Promise<Array>} A promise resolving to processed property data
 * @throws {Error} When property data cannot be fetched or processed
 */
export async function fetchAndProcessPropertyData() {
  try {
    // Try multiple paths for better compatibility across environments
    const paths = [
      './properties.json',
      '../properties.json',
      '/properties.json',
      '/AshtonGray/properties.json',
    ];

    for (const path of paths) {
      try {
        const response = await fetch(path);
        if (response.ok) {
          const data = await response.json();
          if (data?.properties && Array.isArray(data.properties)) {
            // console.log(`Successfully loaded properties from: ${path}`);
            return processProperties(data.properties);
          }
        }
      } catch (pathError) {
        console.warn(`Failed to load from ${path}`, pathError);
        // Continue to next path
      }
    }

    // If we reach here, none of the paths worked
    console.warn('Using fallback property data');
    return processProperties(FALLBACK_PROPERTIES);
  } catch (error) {
    console.error('Error loading properties:', error);
    // Use fallback data instead of throwing
    console.warn('Using fallback property data after error');
    return processProperties(FALLBACK_PROPERTIES);
  }
}

/**
 * Processes raw property data into a standardized format with geocoding.
 * @param {Array<Object>} rawProperties - The raw property data from JSON
 * @returns {Promise<Array<Object>>} Processed property data with coordinates
 */
async function processProperties(rawProperties) {
  // Process all properties
  const processedProperties = rawProperties.map((prop, index) => {
    // Use lat and lng from the JSON data
    const position = {
      lat: parseFloat(prop.lat),
      lng: parseFloat(prop.lng),
    };

    // Add index to help with debugging
    return createPropertyData(prop, position, index);
  });

  // // Final check for data integrity
  // processedProperties.forEach((prop) => {
  //   console.log(`Verified property ${prop.id}:`, {
  //     name: prop.name,
  //     size: prop.size,
  //     co_tenants: prop.co_tenants,
  //     available_space: prop.available_space,
  //     availability: prop.availability,
  //   });
  // });

  return processedProperties;
}

/**
 * Geocodes an address to get latitude and longitude.
 * @param {google.maps.Geocoder} geocoder - The Google Maps Geocoder instance
 * @param {string} address - The address to geocode
 * @returns {Promise<{lat: number, lng: number}>} The latitude and longitude
 * @throws {Error} When geocoding fails
 */
async function geocodeAddress(geocoder, address) {
  const { results } = await geocoder.geocode({ address });
  if (results.length === 0) throw new Error('No results found');
  return results[0].geometry.location.toJSON();
}

/**
 * Creates standardized property data object.
 * @param {Object} prop - Raw property data
 * @param {{lat: number, lng: number}} position - Geocoded position
 * @param {number} index - Index for debugging
 * @returns {Object} Standardized property data
 */
function createPropertyData(prop, position, index) {
  const result = { ...prop, position };

  // Determine status
  const avail = (prop.availability || '').toLowerCase();
  const status = avail.includes('completed')
    ? 'completed'
    : /available/i.test(avail)
      ? 'available'
      : 'in development';
  result.status = status;

  // available_space fallback
  if (!prop.available_space) {
    result.available_space =
      status === 'available'
        ? prop.size || 'Contact for details'
        : status === 'development'
          ? 'In Development'
          : 'None Available';
  }

  // co_tenants fallback
  if (!prop.co_tenants) {
    result.co_tenants =
      status === 'completed'
        ? 'Current Tenant Info Available'
        : status === 'development'
          ? 'Pre-Leasing - No Current Tenants'
          : 'No Current Tenants';
  }

  // Ensure raw availability remains
  result.availability = prop.availability || '';

  // Ensure size picks up lot_size if needed
  result.size = prop.size || prop.lot_size || '';

  // 4. Process images array
  const defaultImage = '../images/placeholder.jpg';
  const imgs =
    Array.isArray(prop.images) && prop.images.length
      ? prop.images.map((img) =>
          img.includes('/') ? img : `../images/properties/${img}`
        )
      : [defaultImage];
  result.images = imgs;
  result.image = imgs[0];

  return result;
}

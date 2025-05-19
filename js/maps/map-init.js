/**
 * @fileoverview Main entry point for the AshtonGray properties map.
 * Handles map initialization and coordinates between modules.
 */

import { darkMapStyle } from './map-styles.js';
import { propertyManager } from './property-service.js';
import { addPropertiesToMap, setupMapLayerToggle } from './map-ui.js';
import './map-animation.js';

// Constants
const API_KEY = 'AIzaSyB6b_HBB73DUmJqonbaJXi77iIK28Q3ums';
// const API_KEY = '';

// Cache configuration
const CACHE_KEY = 'ag_map_data';
const CACHE_VERSION = 1;
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours
const ENABLE_CACHE = false; // Set to false to disable cache for debugging

// Updated center point to show United States centered horizontally
// and positioned vertically to show more of the southern US
const DEFAULT_CENTER = { lat: 37.5, lng: -96.0 };
// Adjusted zoom level for coast-to-coast view
const DEFAULT_ZOOM = 5.0;
const TILT_ZOOM_THRESHOLD = 17; // Minimum zoom level where tilt is available
const MAP_LOADED = 'mapLoaded'; // Event name for map loaded state

// Store map reference for potential external use
export let mapInstance = null;

/**
 * Simple map cache implementation
 */
const mapCache = {
  /**
   * Saves data to cache
   * @param {string} key - Cache key
   * @param {*} data - Data to cache
   */
  saveData(key, data) {
    if (!ENABLE_CACHE) {
      console.log('📵 Cache disabled, not saving data');
      return;
    }
    try {
      const cacheItem = {
        version: CACHE_VERSION,
        timestamp: Date.now(),
        data: data,
      };
      localStorage.setItem(key, JSON.stringify(cacheItem));
      console.log(`🔒 Map data cached (${key})`);
    } catch (error) {
      console.warn('Cache save failed:', error);
    }
  },

  /**
   * Retrieves data from cache if available and valid
   * @param {string} key - Cache key
   * @returns {*|null} - Cached data or null if not found/expired
   */
  getData(key) {
    if (!ENABLE_CACHE) {
      console.log('📵 Cache disabled, not retrieving data');
      return null;
    }
    try {
      const cachedData = localStorage.getItem(key);
      if (!cachedData) return null;

      const cacheItem = JSON.parse(cachedData);

      // Check version and expiry
      if (
        cacheItem.version !== CACHE_VERSION ||
        Date.now() - cacheItem.timestamp > CACHE_EXPIRY
      ) {
        console.log('🔄 Cache expired or version mismatch');
        localStorage.removeItem(key);
        return null;
      }

      const timeAgo = Math.round(
        (Date.now() - cacheItem.timestamp) / 1000 / 60
      );
      console.log(`🔓 Using cached map data (${timeAgo} minutes old)`);
      return cacheItem.data;
    } catch (error) {
      console.warn('Cache retrieval failed:', error);
      return null;
    }
  },

  /**
   * Clears all map-related cache items
   * @returns {boolean} - True if cache was cleared successfully
   */
  clearCache() {
    try {
      // Clear all map-related cache items
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(CACHE_KEY + '_state');
      console.log('🧹 Map cache cleared');
      return true;
    } catch (error) {
      console.warn('Cache clearing failed:', error);
      return false;
    }
  },

  /**
   * Saves map view state (position, zoom, map type)
   * @param {google.maps.Map} map - Map instance
   */
  saveMapState(map) {
    if (!map || !ENABLE_CACHE) return;

    try {
      const center = map.getCenter();
      const mapState = {
        center: { lat: center.lat(), lng: center.lng() },
        zoom: map.getZoom(),
        mapTypeId: map.getMapTypeId(),
      };
      this.saveData(CACHE_KEY + '_state', mapState);
    } catch (error) {
      console.warn('Failed to save map state:', error);
    }
  },

  /**
   * Restores map view state if available
   * @param {google.maps.Map} map - Map instance
   * @returns {boolean} True if state was restored
   */
  restoreMapState(map) {
    if (!map || !ENABLE_CACHE) return false;

    const state = this.getData(CACHE_KEY + '_state');
    if (!state) return false;

    try {
      if (state.center) {
        console.log(
          `🔄 Restoring map position: ${state.center.lat.toFixed(
            4
          )}, ${state.center.lng.toFixed(4)}, zoom: ${state.zoom}`
        );
        map.setCenter(state.center);
      }

      if (state.zoom) {
        map.setZoom(state.zoom);
      }

      if (state.mapTypeId && map.mapTypes.get(state.mapTypeId)) {
        map.setMapTypeId(state.mapTypeId);

        // Update toggle button if map type was changed to satellite
        if (state.mapTypeId === 'hybrid') {
          const toggleButton = document.querySelector('.layer-toggle-button');
          if (toggleButton) {
            toggleButton.dataset.currentMode = 'satellite';
            const thumbnail = toggleButton.querySelector('.layer-thumbnail');
            const label = toggleButton.querySelector('.layer-label');

            if (thumbnail) {
              thumbnail.classList.toggle('dark-mode', true);
              thumbnail.classList.toggle('satellite-mode', false);
            }

            if (label) {
              label.textContent = 'Dark';
            }
          }
        }
      }

      return true;
    } catch (error) {
      console.warn('Failed to restore map state:', error);
      return false;
    }
  },
};

/**
 * Initializes the page and loads the Google Maps API.
 */
document.addEventListener('DOMContentLoaded', () => {
  loadGoogleMapsAPI();
  setupMapLoadNotice();
  setupMapAnimationTrigger();
  setupCacheClearingShortcut();

  // Define the global callback for Google Maps
  window.initMap = initMap;
});

/**
 * Sets up a keyboard shortcut to clear the map cache (Ctrl+Shift+C)
 */
function setupCacheClearingShortcut() {
  document.addEventListener('keydown', (event) => {
    // Check for Ctrl+Shift+C key combination
    if (event.ctrlKey && event.shiftKey && event.key === 'C') {
      if (mapCache.clearCache()) {
        // Show browser notification if supported
        if ('Notification' in window) {
          // Check notification permission
          if (Notification.permission === 'granted') {
            showCacheClearedNotification();
          } else if (Notification.permission !== 'denied') {
            // Request permission
            Notification.requestPermission().then((permission) => {
              if (permission === 'granted') {
                showCacheClearedNotification();
              } else {
                // Fall back to alert if permission denied
                alert('Map cache cleared successfully!');
              }
            });
          } else {
            // Fall back to alert if notifications are denied
            alert('Map cache cleared successfully!');
          }
        } else {
          // Notifications not supported, use alert
          alert('Map cache cleared successfully!');
        }

        // Reload the page to apply changes
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    }
  });
}

/**
 * Shows a browser notification that the cache was cleared
 */
function showCacheClearedNotification() {
  const notification = new Notification('AshtonGray Map', {
    body: 'Map cache cleared successfully! Page will reload.',
    icon: '/img/favicon.ico',
  });

  // Auto close notification after 4 seconds
  setTimeout(() => {
    notification.close();
  }, 4000);
}

/**
 * Sets up animation trigger for map section independent of map loading.
 * This ensures animations play even if map loading is delayed.
 */
function setupMapAnimationTrigger() {
  // Empty as map-animation.js now handles all animations
  // This prevents duplicate animation triggers
}

/**
 * Loads the Google Maps API script with recommended loading patterns.
 */
function loadGoogleMapsAPI() {
  const script = document.createElement('script');

  // Remove the CSP test parameter that might trigger ad blockers
  script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initMap&v=weekly&loading=async&libraries=marker`;

  // Add error handling
  script.onerror = () => {
    console.error('Failed to load Google Maps API');
    const mapElement = document.getElementById('map');
    if (mapElement) {
      mapElement.innerHTML =
        '<div style="text-align:center;padding:20px;">Failed to load map. Please disable ad blockers.</div>';
    }
    // Still dispatch the event so animation can proceed
    window.dispatchEvent(new CustomEvent('mapLoaded'));
  };

  script.defer = true;
  script.async = true;
  document.head.appendChild(script);

  // Set a timeout to check if Maps API loaded
  setTimeout(() => {
    if (!window.google?.maps) {
      console.warn('Google Maps API may be blocked. Showing notice.');
      const notice = document.querySelector('#map .load-notice');
      if (notice) {
        notice.style.display = 'block';
      }
    }
  }, 5000);
}

/**
 * Sets up a notice in case the map fails to load (likely due to ad blockers).
 */
function setupMapLoadNotice() {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  const notice = document.createElement('div');
  notice.style =
    'display:none; position:absolute; bottom:10px; left:10px; background:rgba(0,0,0,0.7); color:white; padding:10px; border-radius:4px; z-index:1000;';
  notice.innerHTML =
    "If the map doesn't load, please disable any ad blockers for this site.";
  mapElement.appendChild(notice);

  setTimeout(() => {
    if (!window.google?.maps) {
      notice.style.display = 'block';
    }
  }, 3000);
}

/**
 * Initializes the map and loads property data.
 * This function is called by the Google Maps API as a callback.
 */
async function initMap() {
  // Log cache status
  console.log(`🔧 Map cache is ${ENABLE_CACHE ? 'ENABLED' : 'DISABLED'}`);

  const map = createMap();
  mapInstance = map; // Store reference to map

  const styledMapType = createStyledMap(map);

  setupMapLayerToggle(map, styledMapType);
  setupTiltControl(map);

  // Save map state before unload
  window.addEventListener('beforeunload', () => {
    if (map) {
      mapCache.saveMapState(map);
    }
  });

  try {
    // Modify propertyManager initialization to use cache
    // We do this by monkey patching the initialize method
    const originalInitialize = propertyManager.initialize;
    propertyManager.initialize = async function () {
      // Check cache first
      const cachedProperties = mapCache.getData(CACHE_KEY);
      if (cachedProperties) {
        console.log('🗺️ Using cached property data');
        this.properties = cachedProperties;
        return this.properties;
      }

      // If no cache, call original method
      console.log('🌐 Fetching property data from API');
      const properties = await originalInitialize.call(this);

      // Cache the result after API call
      if (properties && properties.length) {
        mapCache.saveData(CACHE_KEY, properties);
      }

      return properties;
    };

    // Add properties to map using our centralized property manager
    const bounds = await addPropertiesToMap(map);

    // Try to restore previous map state from cache
    const restored = mapCache.restoreMapState(map);

    // If couldn't restore state, use default
    if (!restored) {
      console.log('📍 Using default map position');
      map.setCenter(DEFAULT_CENTER);
      map.setZoom(DEFAULT_ZOOM);
    }

    // Wait for map to be fully rendered, then dispatch loaded event
    google.maps.event.addListenerOnce(map, 'idle', () => {
      console.log('🗺️ Map fully rendered and idle');
      window.dispatchEvent(new CustomEvent('mapLoaded'));
    });
  } catch (error) {
    console.error('❌ Error loading map data:', error);
    displayMapError();
    // Still dispatch the event so animation can proceed
    window.dispatchEvent(new CustomEvent('mapLoaded'));
  }
}

/**
 * Sets up automatic tilt control based on zoom level.
 * @param {google.maps.Map} map - The map instance
 */
function setupTiltControl(map) {
  // Set initial tilt based on starting zoom
  updateTiltAngle(map);

  // Update tilt when zoom changes
  map.addListener('zoom_changed', () => {
    updateTiltAngle(map);
  });
}

/**
 * Updates the map tilt angle based on current zoom level.
 * @param {google.maps.Map} map - The map instance
 */
function updateTiltAngle(map) {
  const currentZoom = map.getZoom();
  // Apply 45-degree tilt only when zoom level permits tilting (typically zoom ≥ 17)
  map.setTilt(currentZoom >= TILT_ZOOM_THRESHOLD ? 45 : 0);
}

/**
 * Creates and configures the Google Map.
 * @returns {google.maps.Map} The configured map instance
 */
function createMap() {
  return new google.maps.Map(document.getElementById('map'), {
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    minZoom: 3,
    maxZoom: 21,
    mapTypeId: 'roadmap',
    mapTypeControl: false,
    streetViewControl: true,
    streetViewControlOptions: {
      position: google.maps.ControlPosition.RIGHT_BOTTOM,
    },
    fullscreenControl: true,
    fullscreenControlOptions: {
      position: google.maps.ControlPosition.RIGHT_TOP,
    },
    zoomControl: true,
    zoomControlOptions: {
      position: google.maps.ControlPosition.RIGHT_CENTER,
    },
    tilt: 45,
  });
}

/**
 * Creates the styled map type and sets it as the default.
 * @param {google.maps.Map} map - The map instance
 * @returns {google.maps.StyledMapType} The styled map type
 */
function createStyledMap(map) {
  const styledMapType = new google.maps.StyledMapType(darkMapStyle, {
    name: 'Dark',
  });
  map.mapTypes.set('styled_map', styledMapType);
  map.setMapTypeId('styled_map');
  return styledMapType;
}

/**
 * Displays an error message when the map data cannot be loaded.
 */
function displayMapError() {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  mapElement.innerHTML +=
    '<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.7);padding:20px;border-radius:10px;color:white;text-align:center;">' +
    'Could not load property data.<br>The map will display with limited functionality.</div>';

  // Set map to default view
  if (mapInstance) {
    mapInstance.setCenter(DEFAULT_CENTER);
    mapInstance.setZoom(DEFAULT_ZOOM);
  }
}

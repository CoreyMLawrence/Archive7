/**
 * Geocoding API Configuration
 *
 * This file allows you to easily configure which geocoding APIs to use
 * and set your API keys. Modify the settings below and include this file
 * before proximity-integration.js in your HTML.
 *
 * Available APIs:
 * - nominatim: FREE (OpenStreetMap) - No API key required
 * - google: PAID - High quality, requires Google Maps API key
 * - mapbox: PAID - Good quality, reasonable pricing
 * - here: PAID - Enterprise-focused
 * - bing: PAID - Microsoft ecosystem
 * - geoapify: FREE TIER - Backup option
 */

// ===== API CONFIGURATION =====

// Set your API keys here
const GEOCODING_API_KEYS = {
  google: '', // Your Google Maps API key
  mapbox: '', // Your Mapbox API key
  here: '', // Your HERE API key
  bing: '', // Your Bing Maps API key
  geoapify: '', // Your Geoapify API key
};

// Set which APIs to enable (nominatim is always enabled as fallback)
const ENABLED_APIS = {
  nominatim: true, // FREE - Always available
  google: false, // Set to true if you have a Google Maps API key
  mapbox: false, // Set to true if you have a Mapbox API key
  here: false, // Set to true if you have a HERE API key
  bing: false, // Set to true if you have a Bing Maps API key
  geoapify: false, // Set to true if you have a Geoapify API key
};

// Set the primary API (the first one to try)
// Options: 'nominatim', 'google', 'mapbox', 'here', 'bing', 'geoapify'
const PRIMARY_API = 'nominatim';

// ===== ADVANCED CONFIGURATION =====

// Rate limiting settings (milliseconds between requests)
const RATE_LIMITS = {
  nominatim: 1000, // 1 request per second
  google: 500, // 2 requests per second
  mapbox: 600, // 1.67 requests per second
  here: 500, // 2 requests per second
  bing: 500, // 2 requests per second
  geoapify: 1000, // 1 request per second
};

// Maximum retry attempts for failed API calls
const MAX_RETRIES = 2;

// ===== AUTO-CONFIGURATION FUNCTION =====

/**
 * Configure the proximity search with the settings above
 * Call this function after the proximity integration is loaded
 */
function configureGeocodingApis() {
  if (!window.proximityIntegration) {
    console.warn('Proximity integration not loaded yet');
    return;
  }

  console.log('🔧 Configuring geocoding APIs...');

  // Set API keys
  for (const [apiName, apiKey] of Object.entries(GEOCODING_API_KEYS)) {
    if (apiKey) {
      window.proximityIntegration.setApiKey(apiName, apiKey);
      console.log(`🔑 API key set for ${apiName}`);
    }
  }

  // Enable/disable APIs
  for (const [apiName, enabled] of Object.entries(ENABLED_APIS)) {
    window.proximityIntegration.setApiEnabled(apiName, enabled);
  }

  // Set primary API
  const success = window.proximityIntegration.setPrimaryApi(PRIMARY_API);
  if (success) {
    console.log(`✅ Primary API set to: ${PRIMARY_API}`);
  } else {
    console.warn(`⚠️ Could not set ${PRIMARY_API} as primary API`);
  }

  // Log current configuration
  const status = window.proximityIntegration.getApiStatus();
  console.log('📊 Current API configuration:', status);

  const available = window.proximityIntegration.getAvailableApis();
  console.log(
    '✅ Available APIs:',
    available.map((api) => api.displayName)
  );
}

// Auto-configure when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', configureGeocodingApis);
} else {
  // Page already loaded, configure immediately
  configureGeocodingApis();
}

// Also configure when proximity integration becomes available
document.addEventListener('proximityIntegrationReady', configureGeocodingApis);

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    GEOCODING_API_KEYS,
    ENABLED_APIS,
    PRIMARY_API,
    RATE_LIMITS,
    MAX_RETRIES,
    configureGeocodingApis,
  };
}

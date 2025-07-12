# Multi-API Geocoding System

This system provides easy configuration and fallback between multiple geocoding APIs for the proximity search feature.

## Available APIs

| API             | Type      | Quality   | Cost                | API Key Required |
| --------------- | --------- | --------- | ------------------- | ---------------- |
| **Nominatim**   | Free      | Good      | Free                | No               |
| **Google Maps** | Paid      | Excellent | $5/1000 requests    | Yes              |
| **Mapbox**      | Paid      | Very Good | $5/1000 requests    | Yes              |
| **HERE**        | Paid      | Very Good | $5/1000 requests    | Yes              |
| **Bing Maps**   | Paid      | Good      | $5/1000 requests    | Yes              |
| **Geoapify**    | Free Tier | Good      | Free tier available | Yes              |

## Quick Setup

### 1. Include the Configuration File

Add this to your HTML before the proximity-integration.js script:

```html
<script src="js/geocoding-config.js"></script>
<script src="js/proximity-integration.js"></script>
```

### 2. Configure Your APIs

Edit `geocoding-config.js` to set your API keys and preferences:

```javascript
// Set your API keys here
const GEOCODING_API_KEYS = {
  google: 'YOUR_GOOGLE_API_KEY', // Optional
  mapbox: 'YOUR_MAPBOX_API_KEY', // Optional
  here: 'YOUR_HERE_API_KEY', // Optional
  bing: 'YOUR_BING_API_KEY', // Optional
  geoapify: 'YOUR_GEOAPIFY_API_KEY', // Optional
};

// Enable the APIs you want to use
const ENABLED_APIS = {
  nominatim: true, // Always enabled (free)
  google: true, // Set to true if you have a key
  mapbox: false, // Set to true if you have a key
  here: false, // Set to true if you have a key
  bing: false, // Set to true if you have a key
  geoapify: false, // Set to true if you have a key
};

// Set your preferred primary API
const PRIMARY_API = 'google'; // or 'nominatim', 'mapbox', etc.
```

### 3. Automatic Configuration

The system will automatically configure itself when the page loads. You can also manually configure it:

```javascript
// Manual configuration
window.proximityIntegration.setApiKey('google', 'YOUR_API_KEY');
window.proximityIntegration.setPrimaryApi('google');
window.proximityIntegration.setApiEnabled('google', true);
```

## API Configuration Details

### Nominatim (OpenStreetMap) - FREE

- **Base URL**: `https://nominatim.openstreetmap.org`
- **Rate Limit**: 1 request per second
- **Quality**: Good for most use cases
- **Cost**: Free
- **API Key**: Not required

### Google Maps Geocoding - PAID

- **Base URL**: `https://maps.googleapis.com/maps/api/geocode/json`
- **Rate Limit**: 2 requests per second
- **Quality**: Excellent
- **Cost**: $5 per 1000 requests
- **API Key**: Required

### Mapbox Geocoding - PAID

- **Base URL**: `https://api.mapbox.com/geocoding/v5/mapbox.places`
- **Rate Limit**: 1.67 requests per second
- **Quality**: Very Good
- **Cost**: $5 per 1000 requests
- **API Key**: Required

### HERE Geocoding - PAID

- **Base URL**: `https://geocode.search.hereapi.com/v1/geocode`
- **Rate Limit**: 2 requests per second
- **Quality**: Very Good
- **Cost**: $5 per 1000 requests
- **API Key**: Required

### Bing Maps - PAID

- **Base URL**: `https://dev.virtualearth.net/REST/v1/Locations`
- **Rate Limit**: 2 requests per second
- **Quality**: Good
- **Cost**: $5 per 1000 requests
- **API Key**: Required

### Geoapify - FREE TIER

- **Base URL**: `https://api.geoapify.com/v1/geocode/search`
- **Rate Limit**: 1 request per second
- **Quality**: Good
- **Cost**: Free tier available
- **API Key**: Required

## Usage Examples

### Basic Setup (Free)

```javascript
// Use only Nominatim (free)
window.proximityIntegration.setPrimaryApi('nominatim');
```

### Premium Setup (Google Maps)

```javascript
// Set Google Maps as primary
window.proximityIntegration.setApiKey('google', 'YOUR_GOOGLE_API_KEY');
window.proximityIntegration.setPrimaryApi('google');
```

### Multi-API Fallback Setup

```javascript
// Enable multiple APIs for better reliability
window.proximityIntegration.setApiKey('google', 'YOUR_GOOGLE_API_KEY');
window.proximityIntegration.setApiKey('mapbox', 'YOUR_MAPBOX_API_KEY');

window.proximityIntegration.setApiEnabled('google', true);
window.proximityIntegration.setApiEnabled('mapbox', true);

// Set Google as primary, with fallback to Mapbox, then Nominatim
window.proximityIntegration.setPrimaryApi('google');
```

### Check Current Configuration

```javascript
// Get current API status
const status = window.proximityIntegration.getApiStatus();
console.log('Primary API:', status.primaryApiName);
console.log('Available APIs:', status.apis);

// Get list of available APIs
const available = window.proximityIntegration.getAvailableApis();
console.log('Available APIs:', available);
```

## Fallback Strategy

The system uses a smart fallback strategy:

1. **Mock Data**: First checks against pre-defined coordinates
2. **Primary API**: Uses your configured primary API
3. **Fallback APIs**: If primary fails, tries other enabled APIs in priority order
4. **Cache**: Results are cached to avoid repeated API calls

## Rate Limiting

Each API has its own rate limiting to respect their usage limits:

- **Nominatim**: 1 request per second
- **Google Maps**: 2 requests per second
- **Mapbox**: 1.67 requests per second
- **HERE**: 2 requests per second
- **Bing Maps**: 2 requests per second
- **Geoapify**: 1 request per second

## Error Handling

The system includes comprehensive error handling:

- **API Failures**: Automatically falls back to next available API
- **Rate Limiting**: Respects API rate limits with automatic delays
- **Retry Logic**: Retries failed requests with exponential backoff
- **Caching**: Caches successful results to reduce API calls

## Monitoring and Debugging

### Console Logs

The system provides detailed console logs:

- `📍` - API attempts
- `✅` - Successful API calls
- `❌` - Failed API calls
- `⏳` - Rate limiting delays
- `🔧` - Configuration events

### API Status Tracking

```javascript
// Get detailed API performance metrics
const status = window.proximityIntegration.getApiStatus();
console.log('API Performance:', status.apis);
```

## Migration from Old System

If you're upgrading from the old single-API system:

1. **Legacy Support**: The old `setGoogleMapsApiKey()` method still works
2. **Backward Compatibility**: Existing code will continue to work
3. **Enhanced Features**: New multi-API system provides better reliability

## Best Practices

1. **Start with Nominatim**: Use the free API for testing
2. **Add Premium APIs**: Add paid APIs for production use
3. **Monitor Usage**: Keep track of API usage and costs
4. **Cache Results**: The system automatically caches results
5. **Test Fallbacks**: Ensure your fallback strategy works

## Troubleshooting

### Common Issues

1. **No APIs Available**: Check that at least one API is enabled
2. **API Key Errors**: Verify your API keys are correct
3. **Rate Limiting**: The system automatically handles rate limits
4. **Network Issues**: The system will retry failed requests

### Debug Mode

Enable detailed logging:

```javascript
// Enable debug mode (if available)
if (window.proximityIntegration.debug) {
  window.proximityIntegration.debug = true;
}
```

## Support

For issues or questions:

1. Check the console logs for error messages
2. Verify your API keys are correct
3. Ensure your APIs are properly enabled
4. Check the API status for performance metrics

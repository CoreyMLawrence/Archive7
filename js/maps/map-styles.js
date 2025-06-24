/**
 * @fileoverview Map styling configurations for the AshtonGray properties map.
 */

/**
 * Dark theme styling for Google Maps.
 * Provides a sophisticated dark appearance with enhanced building details.
 * @type {Array<Object>}
 */
export const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1b1b1b' }] }, // Darker ground
  { elementType: 'labels.text.fill', stylers: [{ color: '#ffffff' }] }, // Make all text white
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  // Keep country and state boundaries visible but change color styling
  {
    featureType: 'administrative.country',
    elementType: 'geometry',
    stylers: [{ color: '#11c4d4', visibility: 'on', weight: 1 }],
  },
  {
    featureType: 'administrative.province',
    elementType: 'geometry',
    stylers: [{ color: '#11c4d4', visibility: 'on', weight: 1 }],
  },
  // Turn off Native American reservations and other land parcels
  {
    featureType: 'administrative.land_parcel',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'administrative.locality',
    stylers: [{ visibility: 'on' }], // Keep cities visible
  },
  {
    featureType: 'administrative.neighborhood',
    stylers: [{ visibility: 'on' }], // Keep neighborhoods visible
  },
  // Add building outlines
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#3a3a3a', visibility: 'on', weight: 1 }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.fill',
    stylers: [{ color: '#3c3c3c' }, { visibility: 'on' }], // Lighter building fill
  },
  // Add more specific building styles
  {
    featureType: 'poi.business',
    elementType: 'geometry.fill',
    stylers: [{ visibility: 'on', color: '#2d2d2d' }],
  },
  {
    featureType: 'poi.business',
    elementType: 'geometry.stroke',
    stylers: [{ visibility: 'on', color: '#3a3a3a', weight: 1 }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#0c1020' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#ffffff' }], // Ensure water labels are also white
  },
  // Additional building detail
  {
    featureType: 'poi.attraction',
    stylers: [{ visibility: 'on' }, { color: '#2f2f2f' }],
  },
  {
    featureType: 'poi.government',
    stylers: [{ visibility: 'on' }, { color: '#2d2d2d' }],
  },
  {
    featureType: 'poi.medical',
    stylers: [{ visibility: 'on' }, { color: '#2a2a2a' }],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.fill',
    stylers: [{ color: '#2d2d2d' }, { visibility: 'on' }, { lightness: -10 }],
  },
  // Amplify building fill contrast
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.fill',
    stylers: [{ color: '#2f2f2f' }, { visibility: 'on' }, { lightness: -5 }],
  },
  // Define building outlines more clearly
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#444444' }, { visibility: 'on' }, { weight: 1.5 }],
  },
  // Sharpen text styles
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#ffffff' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#181818' }],
  },
  // Reduce prominence of POI labels while maintaining visibility
  {
    featureType: 'poi',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'simplified' }, { saturation: -50 }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text',
    stylers: [{ visibility: 'on' }, { lightness: -10 }],
  },
  {
    featureType: 'poi.business',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.business',
    elementType: 'labels.text',
    stylers: [{ visibility: 'on' }, { lightness: -15 }],
  },
];

/**
 * Gets the appropriate color for a property status marker.
 * @param {string} status - The property status ('available', 'completed', or 'development')
 * @returns {string} The color hex code
 */
export function getStatusColor(status) {
  // Enhanced colors with gradients for 3D effect
  const colors = {
    available: '#4285f4', // Blue (changed from teal)
    leased: '#20edb0', // Teal (changed from orange, legacy support)
    completed: '#20edb0', // Teal (changed from orange)
    development: '#b65aff', // Brighter purple
    'in development': '#b65aff', // Support both formats for backward compatibility
  };
  return colors[status] || '#4285f4';
}

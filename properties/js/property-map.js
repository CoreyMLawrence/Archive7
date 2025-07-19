/**
 * @fileoverview Property Map - Single property map component
 * Shows a single property location with dark theme and satellite toggle
 * Matches the exact functionality of the home page map
 */

import { darkMapStyle } from '../../js/maps/map-styles.js';

// Constants
const API_KEY = 'AIzaSyB6b_HBB73DUmJqonbaJXi77iIK28Q3ums';

// Property data for AG 178th and May
const PROPERTY_DATA = {
  id: 'ag-178th-and-may',
  name: 'AG 178th and May',
  address: 'N May Ave, Edmond, OK 73012',
  position: { lat: 35.655195, lng: -97.567663 },
  availability: 'Available',
  size: '6,000 SF',
  available_space: '1,000-6,000 SF',
  description:
    '• High demand West Edmond area\\n• Dense residential developments behind site\\n• Adjacent to Starbucks, Taco Bell and 7 Brew Coffee',
};

// Store map reference
let propertyMapInstance = null;

/**
 * Initializes the property map when the page loads
 */
document.addEventListener('DOMContentLoaded', () => {
  loadGoogleMapsAPI();
});

/**
 * Loads the Google Maps API
 */
function loadGoogleMapsAPI() {
  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&callback=initPropertyMap&v=weekly&loading=async&libraries=marker`;
  script.defer = true;
  script.async = true;
  document.head.appendChild(script);
}

/**
 * Global callback function for Google Maps API
 */
window.initPropertyMap = async function () {
  try {
    propertyMapInstance = createPropertyMap();
    const styledMapType = createStyledMap(propertyMapInstance);

    setupMapLayerToggle(propertyMapInstance, styledMapType);
    setupSatelliteToggle(propertyMapInstance);
    addPropertyMarker(propertyMapInstance);

    // Animation is now handled by GSAP in property-map-animation.js
  } catch (error) {
    console.error('Error initializing property map:', error);
    displayMapError();
  }
};

/**
 * Creates and configures the Google Map - Matching Home Page
 */
function createPropertyMap() {
  // Map configuration - created here where google object is available
  const MAP_CONFIG = {
    center: PROPERTY_DATA.position,
    zoom: 13, // More zoomed out than before
    minZoom: 7, // Allow zooming out much farther
    maxZoom: 21, // Reasonable max zoom level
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
    tilt: 0,
  };

  return new google.maps.Map(
    document.getElementById('property-map'),
    MAP_CONFIG
  );
}

/**
 * Creates the styled map type and sets it as the default - Matching Home Page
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
 * Sets up the layer toggle functionality - Matching Home Page Logic Exactly
 */
function setupMapLayerToggle(map, styledMapType) {
  const toggleButton = document.querySelector('.layer-toggle-button');
  if (!toggleButton) return;

  toggleButton.addEventListener('click', () => {
    const currentMode = toggleButton.dataset.currentMode;
    const isDarkMode = currentMode === 'dark';

    // Change the map type
    map.setMapTypeId(isDarkMode ? 'hybrid' : 'styled_map');

    // Update the button's data attribute to reflect the NEW mode
    toggleButton.dataset.currentMode = isDarkMode ? 'satellite' : 'dark';

    const thumbnail = toggleButton.querySelector('.layer-thumbnail');
    const label = toggleButton.querySelector('.layer-label');

    // The thumbnail and label should now show the OPPOSITE of what we're switching to
    // This is because they show what you'll get when you click next
    if (thumbnail) {
      // When in satellite mode, show dark thumbnail (for next click)
      // When in dark mode, show satellite thumbnail (for next click)
      thumbnail.classList.toggle('dark-mode', isDarkMode); // Show dark when in satellite
      thumbnail.classList.toggle('satellite-mode', !isDarkMode); // Show satellite when in dark
    }

    if (label) {
      // When we're in satellite mode, button should say "Dark" (for next click)
      // When we're in dark mode, button should say "Satellite" (for next click)
      label.textContent = isDarkMode ? 'Dark' : 'Satellite';
    }
  });
}

/**
 * Sets up automatic satellite toggle based on zoom level - Matching Home Page
 */
function setupSatelliteToggle(map) {
  const SATELLITE_ZOOM_THRESHOLD = 15; // Zoom level to switch to satellite view

  let userManuallyChanged = false; // Track if user manually toggled
  let lastZoomLevel = map.getZoom(); // Track the last zoom level
  let isInitialLoad = true; // Track if this is the initial load

  // Update map type when zoom changes
  map.addListener('zoom_changed', () => {
    const currentZoom = map.getZoom();
    updateMapTypeByZoom(map, currentZoom, lastZoomLevel);
    lastZoomLevel = currentZoom;
    isInitialLoad = false; // Mark as no longer initial load
  });

  // Listen for manual toggle button clicks to track user changes
  const toggleButton = document.querySelector('.layer-toggle-button');
  if (toggleButton) {
    toggleButton.addEventListener('click', () => {
      userManuallyChanged = true;
      // Reset the flag after a short delay to allow future auto-toggles
      setTimeout(() => {
        userManuallyChanged = false;
      }, 2000); // 2 second delay
    });
  }

  function updateMapTypeByZoom(map, currentZoom, previousZoom) {
    const toggleButton = document.querySelector('.layer-toggle-button');

    if (!toggleButton) return;

    // Only auto-toggle if user hasn't manually changed recently
    if (!userManuallyChanged) {
      // Trigger when zooming OUT to the threshold OR on initial load below threshold
      if (
        (currentZoom <= SATELLITE_ZOOM_THRESHOLD &&
          previousZoom > SATELLITE_ZOOM_THRESHOLD) ||
        (isInitialLoad && currentZoom <= SATELLITE_ZOOM_THRESHOLD)
      ) {
        // Simulate a click on the toggle button to trigger the existing logic
        toggleButton.click();
      }
    }
  }
}

/**
 * Adds the property marker to the map - Using Home Page Marker Style
 */
function addPropertyMarker(map) {
  // Import getStatusColor function for marker styling
  const getStatusColor = (status) => {
    const colors = {
      available: '#4285f4', // Blue
      leased: '#20edb0', // Teal (legacy support)
      completed: '#20edb0', // Teal
      development: '#b65aff', // Purple
      'in development': '#b65aff', // Support both formats
    };
    return colors[status] || '#4285f4';
  };

  const marker = new google.maps.Marker({
    position: PROPERTY_DATA.position,
    map: map,
    title: PROPERTY_DATA.name,
    propertyStatus: PROPERTY_DATA.availability.toLowerCase(),
    icon: {
      path: 'M12,2 C12,2 2,2 2,12 C2,18 12,22 12,30 C12,22 22,18 22,12 C22,2 12,2 12,2 Z',
      fillColor: getStatusColor(PROPERTY_DATA.availability.toLowerCase()),
      fillOpacity: 0.94,
      strokeColor: '#FFFFFF',
      strokeWeight: 1.5,
      scale: 1.25,
      anchor: new google.maps.Point(12, 30),
      labelOrigin: new google.maps.Point(0, 0),
    },
    zIndex: 1000,
    animation: google.maps.Animation.DROP,
  });

  return marker;
}

/**
 * Displays an error message if the map fails to load
 */
function displayMapError() {
  const mapElement = document.getElementById('property-map');
  if (mapElement) {
    mapElement.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        background: rgba(0, 0, 0, 0.1);
        color: var(--white);
        font-size: 1rem;
        text-align: center;
        padding: 2rem;
      ">
        <div>
          <p>Unable to load map</p>
          <p style="font-size: 0.875rem; opacity: 0.7; margin-top: 0.5rem;">
            Please check your internet connection and try again.
          </p>
        </div>
      </div>
    `;
  }
}

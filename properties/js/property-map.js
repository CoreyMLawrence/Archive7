/**
 * @fileoverview Property Map - Single property map component
 * Shows a single property location with dark theme and satellite toggle
 * Matches the exact functionality of the home page map
 */

import { darkMapStyle } from '../../js/maps/map-styles.js';

// Constants
const API_KEY = 'AIzaSyB6b_HBB73DUmJqonbaJXi77iIK28Q3ums';

// Store map reference
let propertyMapInstance = null;
let propertyData = null;
let allPropertiesData = [];

/**
 * Initializes the property map when the page loads
 */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Get the current property ID from the URL
    const propertyId = getPropertyIdFromUrl();

    // Load all property data from properties.json
    const allProperties = await loadAllPropertyData();

    if (allProperties.length > 0) {
      // Find the current property
      propertyData = allProperties.find((p) => p.id === propertyId);

      if (propertyData) {
        allPropertiesData = allProperties;
        loadGoogleMapsAPI();
      } else {
        console.error('Current property data not found');
        displayMapError('Property data not found');
      }
    } else {
      console.error('No property data found');
      displayMapError('No property data found');
    }
  } catch (error) {
    console.error('Error loading property data:', error);
    displayMapError('Error loading property data');
  }
});

/**
 * Gets the property ID from the current URL
 */
function getPropertyIdFromUrl() {
  const path = window.location.pathname;
  const segments = path.split('/');
  // Look for the property ID in the URL path
  for (let i = 0; i < segments.length; i++) {
    if (segments[i] === 'properties' && segments[i + 1]) {
      return segments[i + 1];
    }
  }
  return null;
}

/**
 * Loads all property data from properties.json
 */
async function loadAllPropertyData() {
  try {
    const response = await fetch('../../properties.json');
    const data = await response.json();

    return data.properties.map((property) => ({
      id: property.id,
      name: property.name,
      address: property.address,
      position: {
        lat: parseFloat(property.lat),
        lng: parseFloat(property.lng),
      },
      availability: property.availability,
      size: property.size,
      available_space: property.available_space,
      description: property.description,
    }));
  } catch (error) {
    console.error('Error fetching property data:', error);
    return [];
  }
}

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
    if (!propertyData) {
      throw new Error('Property data not available');
    }

    propertyMapInstance = createPropertyMap();
    const styledMapType = createStyledMap(propertyMapInstance);

    setupMapLayerToggle(propertyMapInstance, styledMapType);
    setupSatelliteToggle(propertyMapInstance);
    addAllPropertyMarkers(propertyMapInstance);

    // Animation is now handled by GSAP in property-map-animation.js
  } catch (error) {
    console.error('Error initializing property map:', error);
    displayMapError('Error initializing map');
  }
};

/**
 * Creates and configures the Google Map - Matching Home Page
 */
function createPropertyMap() {
  // Map configuration - created here where google object is available
  const MAP_CONFIG = {
    center: propertyData.position,
    zoom: 13, // More zoomed out than before
    minZoom: 5, // Allow zooming out much farther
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
      const currentMode = toggleButton.dataset.currentMode;
      const isCurrentlyDark = currentMode === 'dark';

      // Only trigger when zooming IN past the threshold AND currently in dark mode
      // OR on initial load above threshold AND currently in dark mode
      if (currentZoom >= SATELLITE_ZOOM_THRESHOLD && isCurrentlyDark) {
        if (previousZoom < SATELLITE_ZOOM_THRESHOLD || isInitialLoad) {
          // Simulate a click on the toggle button to trigger the existing logic
          toggleButton.click();
        }
      }
    }
  }
}

/**
 * Adds all property markers to the map - Using Home Page Marker Style
 */
function addAllPropertyMarkers(map) {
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

  allPropertiesData.forEach((property) => {
    const isCurrentProperty = property.id === propertyData.id;

    const marker = new google.maps.Marker({
      position: property.position,
      map: map,
      title: property.name,
      propertyStatus: property.availability.toLowerCase(),
      icon: {
        path: 'M12,2 C12,2 2,2 2,12 C2,18 12,22 12,30 C12,22 22,18 22,12 C22,2 12,2 12,2 Z',
        fillColor: getStatusColor(property.availability.toLowerCase()),
        fillOpacity: isCurrentProperty ? 0.94 : 0.7, // Current property more opaque
        strokeColor: '#FFFFFF',
        strokeWeight: isCurrentProperty ? 1.5 : 1, // Current property thicker stroke
        scale: isCurrentProperty ? 1.25 : 1, // Current property larger
        anchor: new google.maps.Point(12, 30),
        labelOrigin: new google.maps.Point(0, 0),
      },
      zIndex: isCurrentProperty ? 1000 : 500, // Current property on top
      animation: isCurrentProperty ? google.maps.Animation.DROP : null, // Only animate current property
    });

    // Add click listener for navigation
    marker.addListener('click', () => {
      if (!isCurrentProperty) {
        // Navigate to the property page
        window.location.href = `../${property.id}/`;
      }
    });
  });
}

/**
 * Displays an error message if the map fails to load
 */
function displayMapError(message = 'Unable to load map') {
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
          <p>${message}</p>
          <p style="font-size: 0.875rem; opacity: 0.7; margin-top: 0.5rem;">
            Please check your internet connection and try again.
          </p>
        </div>
      </div>
    `;
  }
}

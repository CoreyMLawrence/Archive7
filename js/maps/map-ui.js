/**
 * @fileoverview UI components for the property map, including markers and info windows.
 */

import { getStatusColor } from './map-styles.js';
import {
  openPropertyModal,
  initializePropertyModal,
} from './property-modal.js';
import { propertyManager } from './property-service.js';

// State management
const mapState = {
  lockedInfoWindow: null,
  hoverTimeout: null,
  closeTimeout: null,
  activeInfoWindow: null,
  propertyMarkers: [],
  infoWindows: new Set(),
};

/**
 * Adds properties as markers to the map with appropriate info windows.
 * @param {Array<Object>} properties - The processed property data
 * @param {google.maps.Map} map - The Google Maps instance
 * @returns {google.maps.LatLngBounds} Bounds containing all properties
 */
export async function addPropertiesToMap(map) {
  const bounds = new google.maps.LatLngBounds();
  mapState.propertyMarkers = []; // Reset markers array

  // Initialize and get properties from centralized property manager
  const properties = await propertyManager.initialize();

  properties.forEach((property, index) => {
    const marker = createPropertyMarker(property, map);
    const infoWindow = createPropertyInfoWindow(property);

    // Store marker reference
    mapState.propertyMarkers.push({
      marker,
      property,
      element: marker.getElement?.() || null,
    });

    setupInfoWindowDomEvents(infoWindow);
    setupMarkerInteractions(marker, infoWindow, map);
    bounds.extend(property.position);
  });

  // Map click handler
  map.addListener('click', () => {
    closeNonLockedInfoWindows();
  });

  // Filter event listener
  document.addEventListener('mapFilterChanged', (event) => {
    filterMarkersByStatus(event.detail.statuses);
  });

  // Initialize modal after map setup
  requestAnimationFrame(() => {
    initializePropertyModal();
    setupModalEventHandlers();
  });

  return bounds;
}

/**
 * Closes all non-locked info windows
 */
function closeNonLockedInfoWindows() {
  mapState.infoWindows.forEach((iw) => {
    if (iw !== mapState.lockedInfoWindow) {
      iw.close();
      mapState.infoWindows.delete(iw);
    }
  });
}

/**
 * Filters markers by property status
 * @param {Array<string>} activeStatuses - Array of active status values
 */
function filterMarkersByStatus(activeStatuses) {
  mapState.propertyMarkers.forEach(({ marker, property, element }) => {
    // Handle both "development" and "in development" cases
    const isVisible = activeStatuses.some((status) => {
      if (
        status === 'development' &&
        (property.status === 'development' ||
          property.status === 'in development')
      ) {
        return true;
      }
      return status === property.status;
    });

    if (element) {
      element.classList.toggle('hidden', !isVisible);
      setTimeout(() => {
        marker.setClickable(isVisible);
      }, 300);
    } else {
      marker.setVisible(isVisible);
      marker.setClickable(isVisible);
    }
  });
}

/**
 * Creates a property marker with optimized styling
 */
function createPropertyMarker(property, map) {
  // Handle both "leased" and "completed" statuses for backward compatibility
  let status = property.status;
  if (status === 'leased') {
    status = 'completed'; // Map leased to completed for color purposes
  }

  // Suppress Google Maps Marker deprecation warning
  const originalWarn = console.warn;
  console.warn = function (...args) {
    const message = args.join(' ');
    if (
      message.includes('google.maps.Marker is deprecated') ||
      message.includes('google.maps.marker.AdvancedMarkerElement')
    ) {
      return; // Silently ignore this specific warning
    }
    originalWarn.apply(console, args);
  };

  const marker = new google.maps.Marker({
    position: property.position,
    map,
    title: property.name,
    propertyStatus: status, // Store normalized status for filtering
    icon: {
      path: 'M12,2 C12,2 2,2 2,12 C2,18 12,22 12,30 C12,22 22,18 22,12 C22,2 12,2 12,2 Z',
      fillColor: getStatusColor(status),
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

  // Restore original console.warn
  console.warn = originalWarn;

  return marker;
}

/**
 * Creates an info window for a property
 */
function createPropertyInfoWindow(property) {
  return new google.maps.InfoWindow({
    content: createInfoWindowContent(property),
    maxWidth: 300,
  });
}

/**
 * Sets up DOM event handlers for an info window
 */
function setupInfoWindowDomEvents(infoWindow) {
  google.maps.event.addListener(infoWindow, 'domready', () => {
    const iwContainer = document.querySelector('.gm-style-iw-c');
    if (!iwContainer) return;

    iwContainer.style.pointerEvents = 'auto';

    iwContainer.addEventListener('mouseenter', () => {
      clearTimeout(mapState.closeTimeout);
    });

    iwContainer.addEventListener('mouseleave', () => {
      if (
        infoWindow !== mapState.lockedInfoWindow &&
        mapState.activeInfoWindow === infoWindow
      ) {
        mapState.closeTimeout = setTimeout(() => {
          infoWindow.close();
          mapState.activeInfoWindow = null;
        }, 1500);
      }
    });

    // More info button handler
    const moreInfoBtn = iwContainer.querySelector('.popup-btn-secondary');
    if (moreInfoBtn) {
      moreInfoBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        const propertyId = moreInfoBtn.dataset.propertyId;

        // Find the corresponding property from our markers array
        const markerData = mapState.propertyMarkers.find(
          (item) => (item.property.id || item.property.name) === propertyId
        );

        if (markerData && markerData.property) {
          // Set as active property in central manager - pass the COMPLETE property object
          propertyManager.setActiveProperty(markerData.property);

          // Close info window
          infoWindow.close();
          mapState.activeInfoWindow = null;
          if (mapState.lockedInfoWindow === infoWindow) {
            mapState.lockedInfoWindow = null;
          }

          // Open modal (behaving exactly like clicking the marker)
          openPropertyModal();
        } else {
          console.warn('Property not found for ID:', propertyId);
        }
      });
    }

    // Dispatch event that info window is ready (for popup animations)
    document.dispatchEvent(
      new CustomEvent('infoWindowReady', { detail: { infoWindow } })
    );
  });
}

/**
 * Sets up marker interaction handlers
 */
function setupMarkerInteractions(marker, infoWindow, map) {
  const isTouchScreen =
    'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 1050;

  // Hover handlers (disabled for touch screens or small screens)
  if (!isTouchScreen && !isSmallScreen) {
    marker.addListener('mouseover', () => {
      if (!mapState.lockedInfoWindow) {
        clearTimeout(mapState.hoverTimeout);
        clearTimeout(mapState.closeTimeout);

        mapState.hoverTimeout = setTimeout(() => {
          closeNonLockedInfoWindows();
          mapState.activeInfoWindow = infoWindow;

          // Add 500ms delay before opening InfoWindow (which moves viewport)
          setTimeout(() => {
            infoWindow.open(map, marker);
            mapState.infoWindows.add(infoWindow);
          }, 300);
        }, 400);
      }
    });

    marker.addListener('mouseout', () => {
      clearTimeout(mapState.hoverTimeout);

      if (
        mapState.activeInfoWindow === infoWindow &&
        infoWindow !== mapState.lockedInfoWindow
      ) {
        mapState.closeTimeout = setTimeout(() => {
          if (mapState.activeInfoWindow === infoWindow) {
            infoWindow.close();
            mapState.activeInfoWindow = null;
          }
        }, 1500);
      }
    });
  }

  // Click handler
  marker.addListener('click', () => {
    handleMarkerClick(marker, infoWindow, map);
  });
}

/**
 * Handles marker click with smooth zoom animation
 */
function handleMarkerClick(marker, infoWindow, map) {
  clearTimeout(mapState.hoverTimeout);

  // Find the property associated with this marker
  const markerData = mapState.propertyMarkers.find(
    (item) => item.marker === marker
  );

  if (markerData && markerData.property) {
    // Set as active property in central manager
    propertyManager.setActiveProperty(markerData.property);

    // Just directly open the property modal without zooming or changing the map view
    openPropertyModal();

    /* 
    // COMMENTED OUT: Original zoom and satellite view behavior
    // Close any existing info windows
    if (mapState.lockedInfoWindow) {
      mapState.lockedInfoWindow.close();
      mapState.lockedInfoWindow = null;
    }

    // Open the info window
    infoWindow.open(map, marker);
    mapState.lockedInfoWindow = infoWindow;
    mapState.infoWindows.add(infoWindow);

    // Get the target position and current zoom
    const targetPosition = marker.getPosition();
    const currentZoom = map.getZoom();
    const DETAILED_ZOOM_LEVEL = 19;

    // If we're in satellite already, stay in satellite
    const isCurrentlySatellite = map.getMapTypeId() === 'hybrid';

    // If not in satellite, ensure we're in dark mode for smoother zooming
    if (!isCurrentlySatellite && map.getMapTypeId() !== 'styled_map') {
      map.setMapTypeId('styled_map');
    }

    // First perform the zoom with the current map style (dark mode preferably)
    performSmoothZoom(
      map,
      targetPosition,
      currentZoom,
      DETAILED_ZOOM_LEVEL,
      () => {
        // Only after zoom is complete, switch to satellite if we weren't already in it
        if (!isCurrentlySatellite) {
          // Switch to satellite view
          map.setMapTypeId('hybrid');

          // Update the toggle button to show "Dark" for the next click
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
    );
    */
  } else {
    // Just directly open the property modal
    openPropertyModal();
  }
}

/**
 * Helper function for smoother zooming with appropriate intermediate steps
 * @param {Function} callback - Optional callback to run after zoom completes
 */
function performSmoothZoom(
  map,
  targetPosition,
  currentZoom,
  targetZoom,
  callback
) {
  // First move to an intermediate zoom if we're zoomed out too far
  if (currentZoom < 10) {
    // Smoothly pan to the location first
    map.panTo(targetPosition);
    map.setZoom(10);

    // Short delay before the final smooth zoom animation
    setTimeout(() => {
      smoothZoomTo(map, targetPosition, targetZoom, 2000, callback); // Longer duration for smoother zoom
    }, 500); // Increased delay to allow tiles to load at intermediate zoom
  } else {
    // Already at a decent zoom level, go directly to smooth zoom
    smoothZoomTo(map, targetPosition, targetZoom, 2000, callback);
  }
}

/**
 * Performs smooth zoom animation
 * @param {Function} callback - Optional callback to run after zoom completes
 */
function smoothZoomTo(map, targetPosition, targetZoom, duration, callback) {
  const startZoom = map.getZoom();
  const startCenter = map.getCenter();
  const startTime = performance.now();

  const animate = () => {
    const elapsed = performance.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

    map.setCenter({
      lat:
        startCenter.lat() +
        (targetPosition.lat() - startCenter.lat()) * easedProgress,
      lng:
        startCenter.lng() +
        (targetPosition.lng() - startCenter.lng()) * easedProgress,
    });
    map.setZoom(startZoom + (targetZoom - startZoom) * easedProgress);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Animation complete, run callback if provided
      if (typeof callback === 'function') {
        callback();
      }
    }
  };

  requestAnimationFrame(animate);
}

/**
 * Creates HTML content for info window
 */
function createInfoWindowContent(property) {
  const propertyId = property.id || property.name;

  // Normalize status for display - convert "leased" to "completed"
  let status = property.status;
  let statusText = property.status.toUpperCase();

  if (status === 'leased') {
    status = 'completed';
    statusText = 'COMPLETED';
  }

  return `
    <div class="property-popup">
      <div class="popup-content">
        <div class="popup-header">
          <h3>${property.name}</h3>
          <span class="popup-badge ${status}">${statusText}</span>
        </div>
        <div class="popup-address">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>${property.address}</span>
        </div>
        <div class="popup-details">
          <div class="detail-item">
            <span class="detail-label">Size</span>
            <span class="detail-value">${property.size}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Space Available</span>
            <span class="detail-value">${
              property.available_space || 'N/A'
            }</span>
          </div>
        </div>
        <div class="popup-buttons">
          <button class="popup-btn popup-btn-secondary" data-property-id="${propertyId}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            More Info
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Sets up map layer toggle
 */
export function setupMapLayerToggle(map, styledMapType) {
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
 * Sets up reliable modal event handlers
 */
function setupModalEventHandlers() {
  // Don't duplicate event handlers - property-modal.js now handles all modal animations
  // This function now just ensures proper coordination between the two files

  const modalOverlay = document.querySelector('.property-modal-overlay');
  if (!modalOverlay) return;

  // Fix overlay positioning for proper centering container
  Object.assign(modalOverlay.style, {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    width: '100%',
    position: 'fixed',
    top: '0',
    left: '0',
  });

  // Fix the modal itself for vertical centering
  const modal = document.querySelector('.property-modal');
  if (modal) {
    // These styles ensure the modal itself is vertically centered
    Object.assign(modal.style, {
      position: 'relative',
      alignSelf: 'center', // Critical for vertical centering in flexbox
      margin: 'auto', // Also helps with centering
      top: '5vh', // Reset any top value that might be pushing it up
      transform: 'translateY(0)', // Reset any transforms affecting vertical position
      maxHeight: '90vh', // Prevent overflow
    });
  }

  // Check if GSAP is available
  if (typeof gsap !== 'undefined') {
    // Add a handler to ensure modal stays centered after GSAP animations
    document.addEventListener('modalopen', function () {
      // Reset positioning after animations complete
      setTimeout(() => {
        if (modalOverlay && modal) {
          // Reapply critical positioning
          modalOverlay.style.display = 'flex';
          modalOverlay.style.alignItems = 'center';
          modalOverlay.style.justifyContent = 'center';

          // Ensure modal itself stays centered
          modal.style.alignSelf = 'center';
          modal.style.margin = 'auto';
          modal.style.top = '0';
        }
      }, 50);
    });

    // Global click handler for "More Info" buttons
    document.addEventListener(
      'click',
      function (event) {
        const target = event.target;
        const infoButton = target.closest('.popup-btn-secondary');

        if (infoButton) {
          const propertyId = infoButton.dataset.propertyId;

          // Find the corresponding property from our markers array
          const markerData = mapState.propertyMarkers.find(
            (item) => (item.property.id || item.property.name) === propertyId
          );

          if (markerData && markerData.property) {
            // Set as active property in central manager - pass the COMPLETE property object
            propertyManager.setActiveProperty(markerData.property);

            // Open modal (will use active property from manager)
            openPropertyModal();
          }

          // Close any open info window
          if (mapState.activeInfoWindow) {
            mapState.activeInfoWindow.close();
          }

          event.stopPropagation();
        }
      },
      false
    );
  }
}

// Initialize only once when DOM is ready
if (document.readyState !== 'loading') {
  initializePropertyModal();
} else {
  document.addEventListener('DOMContentLoaded', () => {
    initializePropertyModal();
  });
}

// Set up a global event listener for modal events
document.addEventListener('modalready', () => {
  setupModalEventHandlers();
});

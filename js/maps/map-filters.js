/**
 * Filters properties based on status
 * @param {string} status - The status to filter by ('available', 'completed', 'development', 'all')
 */
export function filterPropertiesByStatus(status) {
  if (!map || !activeMarkers) return;

  // Handle legacy "leased" status by mapping it to "completed"
  if (status === 'leased') {
    status = 'completed';
  }

  // Special case for legacy "all" button
  if (status === 'all') {
    activeMarkers.forEach((marker) => {
      if (marker.map === null) {
        marker.setMap(map);
      }
    });
    return;
  }

  // Filter markers based on status
  activeMarkers.forEach((marker) => {
    const markerStatus = marker.propertyStatus || marker?.property?.status;
    
    // Handle both "leased" and "completed" status for backward compatibility
    const isCompleted = markerStatus === 'completed' || markerStatus === 'leased';
    
    if (status === 'completed' && isCompleted) {
      if (marker.map === null) marker.setMap(map);
    } else if (status === markerStatus) {
      if (marker.map === null) marker.setMap(map);
    } else {
      marker.setMap(null);
    }
  });
}
// Related Properties Logic
// Reuses distance calculation and filtering from proximity search

class RelatedProperties {
  constructor() {
    this.defaultRadiusMiles = 50;
    this.maxRelatedProperties = 1000; // Limit to 1000 related properties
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
   * Format distance for display
   * @param {number} distanceMiles - Distance in miles
   * @returns {string} - Formatted distance string
   */
  formatDistance(distanceMiles) {
    if (distanceMiles < 1) {
      return `0 mi`;
    } else if (distanceMiles < 10) {
      return `${distanceMiles.toFixed(1)} mi`;
    } else {
      return `${Math.round(distanceMiles)} mi`;
    }
  }

  /**
   * Find related properties for a given property
   * @param {Object} currentProperty - The property to find related properties for
   * @param {Array} allProperties - Array of all properties
   * @param {number} radiusMiles - Search radius in miles (default: 50)
   * @returns {Array} - Array of related properties with distance info
   */
  findRelatedProperties(currentProperty, allProperties, radiusMiles = 50) {
    if (!currentProperty || !currentProperty.lat || !currentProperty.lng) {
      console.warn(
        'Current property missing coordinates:',
        currentProperty?.id
      );
      return [];
    }

    if (!allProperties || !Array.isArray(allProperties)) {
      console.warn('No properties array provided');
      return [];
    }

    const radiusKm = radiusMiles * 1.60934; // Convert miles to kilometers

    // Calculate distances and filter properties
    const propertiesWithDistance = allProperties
      .filter((property) => property.id !== currentProperty.id) // Exclude current property
      .map((property) => {
        // Check if property has coordinates
        if (!property.lat || !property.lng) {
          return {
            ...property,
            distanceKm: Infinity,
            distanceMiles: Infinity,
          };
        }

        const distanceKm = this.haversineDistance(
          parseFloat(currentProperty.lat),
          parseFloat(currentProperty.lng),
          parseFloat(property.lat),
          parseFloat(property.lng)
        );

        return {
          ...property,
          distanceKm: distanceKm,
          distanceMiles: this.kmToMiles(distanceKm),
        };
      })
      .filter((property) => property.distanceKm <= radiusKm) // Filter by radius
      .sort((a, b) => a.distanceKm - b.distanceKm) // Sort by distance
      .slice(0, this.maxRelatedProperties); // Limit results

    return propertiesWithDistance;
  }

  /**
   * Generate related properties data for build time
   * @param {Array} allProperties - Array of all properties
   * @returns {Object} - Object with property IDs as keys and related properties as values
   */
  generateRelatedPropertiesData(allProperties) {
    const relatedPropertiesData = {};

    for (const property of allProperties) {
      if (!property.lat || !property.lng) {
        console.warn(
          `Property ${property.id} missing coordinates, skipping related properties`
        );
        continue;
      }

      const relatedProperties = this.findRelatedProperties(
        property,
        allProperties,
        this.defaultRadiusMiles
      );

      if (relatedProperties.length > 0) {
        relatedPropertiesData[property.id] = relatedProperties.map(
          (related) => ({
            id: related.id,
            name: related.name,
            address: related.address,
            distanceMiles: related.distanceMiles,
            formattedDistance: this.formatDistance(related.distanceMiles),
            availability: related.availability || 'Available',
            size: related.size || '',
            available_space: related.available_space || '',
            description: related.description || '',
          })
        );
      }
    }

    return relatedPropertiesData;
  }
}

// Export for use in build scripts
export { RelatedProperties };

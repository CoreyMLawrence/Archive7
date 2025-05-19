/**
 * @fileoverview Property Modal Template - HTML structure for the property detail modal
 * Follows Apple/iOS-inspired design pattern from the site's design language
 */

/**
 * Property Modal Template - Single template literal for the entire modal structure
 * @returns {string} Complete HTML for the property modal
 */
export function getPropertyModalTemplate() {
  return `
    <div class="property-modal-overlay">
      <div class="property-modal">
        <div class="property-modal-header">
          <div class="property-modal-meta">
            <span class="property-modal-badge available">Available</span>
            <div class="property-modal-location">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span id="property-modal-address">Address</span>
            </div>
          </div>
          <button class="property-modal-close" aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="property-modal-content">
          <div class="property-modal-details">
            <div class="property-modal-title">
              <h2>Property Name</h2>
            </div>
            <p class="property-description" id="property-description-element" style="overflow-y:auto;flex-grow:1;">
              Property description will appear here.
            </p>
            <div class="property-modal-buttons">
              <button class="modal-btn modal-btn-secondary">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Download Brochure
              </button>
              <button class="modal-btn modal-btn-primary">
                Contact Us
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="property-modal-media-section">
            <div class="property-modal-media">
              <div class="property-modal-carousel">
                <div class="carousel-container">
                  <!-- Carousel slides will be inserted here dynamically -->
                </div>
                <div class="carousel-controls">
                  <button class="carousel-button carousel-prev" aria-label="Previous slide">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                  </button>
                  <button class="carousel-button carousel-next" aria-label="Next slide">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
                <div class="carousel-nav">
                  <!-- Carousel dots will be inserted here dynamically -->
                </div>
              </div>
            </div>
            <div class="property-detail-grid">
              <div class="detail-item">
                <span class="detail-label">Building Size</span>
                <span class="detail-value" id="property-building-size">Property Size</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Available Space</span>
                <span class="detail-value" id="property-available-space">TBD</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Co-Tenants</span>
                <span class="detail-value" id="property-co-tenants">TBD</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Property Status</span>
                <span class="detail-value" id="property-status">TBD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

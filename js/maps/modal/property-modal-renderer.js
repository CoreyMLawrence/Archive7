/**
 * @fileoverview Property Modal Renderer - handles rendering property data in the modal
 * Contains functions for updating UI elements with property information
 */

import {
  DEFAULT_PLACEHOLDERS,
  LOADING_SPINNER,
  renderCarouselContent,
} from './property-modal-carousel.js';
import {
  adjustDetailValueFontSizes,
  fetchPropertyImages,
  formatPropertyDescription,
  getPropertyBrochureUrl,
  handleResponsiveTitlePosition,
  setupResponsiveTitleHandling,
  fixPropertyPaths,
} from './property-modal-utilities.js';

/**
 * Renders a standard property in the modal
 * @param {Object} property - The property data
 */
export async function renderStandardProperty(property) {
  // Fix property paths for current page context
  const fixedProperty = fixPropertyPaths(property);

  const propertyModal = document.querySelector('.property-modal');

  // Remove any property-specific attributes
  propertyModal.removeAttribute('data-property-id');

  // Get modal header elements
  const modalTitle = document.querySelector('.property-modal-title h2');
  const modalBadge = document.querySelector('.property-modal-badge');
  const modalLocation = document.getElementById('property-modal-address');

  // Get each detail field by its unique ID
  const buildingSizeElement = document.getElementById('property-building-size');
  const availableSpaceElement = document.getElementById(
    'property-available-space'
  );
  const coTenantsElement = document.getElementById('property-co-tenants');
  const propertyStatusElement = document.getElementById('property-status');

  const modalDescription = document.querySelector('.property-description');
  const downloadBtn = document.querySelector('.modal-btn-primary');

  // 1. Update header elements with explicit assignments
  if (modalTitle)
    modalTitle.textContent = fixedProperty.name || 'Property Name';

  if (modalBadge) {
    // Convert 'leased' to 'completed' in the status class
    let statusClass =
      fixedProperty.status ||
      fixedProperty.availability?.toLowerCase() ||
      'available';
    if (statusClass === 'leased') statusClass = 'completed';
    modalBadge.className = 'property-modal-badge ' + statusClass;

    // Convert 'LEASED' to 'COMPLETED' in the status text
    let statusText = (
      fixedProperty.status ||
      fixedProperty.availability ||
      'AVAILABLE'
    ).toUpperCase();
    if (statusText === 'LEASED') statusText = 'COMPLETED';
    modalBadge.textContent = statusText;
  }

  if (modalLocation)
    modalLocation.textContent = fixedProperty.address || 'Address not provided';

  // 2. Update each detail field individually with strict type checking
  // Building Size - explicitly use the size field
  if (buildingSizeElement) {
    buildingSizeElement.textContent =
      fixedProperty.size || fixedProperty.buildingSize || 'TBD';
  }

  // Available Space - explicitly use the available_space field
  if (availableSpaceElement) {
    availableSpaceElement.textContent =
      fixedProperty.available_space || fixedProperty.availableSpace || 'TBD';
  }

  // Co-Tenants - explicitly use the co_tenants field
  if (coTenantsElement) {
    coTenantsElement.textContent =
      fixedProperty.co_tenants || fixedProperty.coTenants || 'TBD';
  }

  // Property Status - custom formatting for "available"
  if (propertyStatusElement) {
    const status =
      fixedProperty.status ||
      fixedProperty.availability ||
      fixedProperty.propertyStatus ||
      '';
    if (status.toLowerCase().includes('available')) {
      propertyStatusElement.textContent = 'Immediate Availability';
    } else {
      propertyStatusElement.textContent =
        status.charAt(0).toUpperCase() + status.slice(1);
    }
  }

  // 3. Update description with clear content management
  if (modalDescription) {
    // Clear existing content safely
    modalDescription.innerHTML = '';

    // Reset styles to defaults
    modalDescription.style.maxHeight = '';
    modalDescription.style.flexGrow = '1';
    modalDescription.style.display = '';
    modalDescription.style.overflowY = 'auto';
    modalDescription.style.margin = '';
    modalDescription.style.padding = '';
    modalDescription.style.flexDirection = '';
    modalDescription.style.justifyContent = '';

    // Create description text with fallback
    const descriptionText =
      fixedProperty.description ||
      `${fixedProperty.name} is a premium commercial property located at ${
        fixedProperty.address
      }. This ${
        fixedProperty.size || fixedProperty.buildingSize
      } property is currently ${
        fixedProperty.status || fixedProperty.availability || 'available'
      }.`;

    // Use formatPropertyDescription to properly render the description as a bulleted list
    modalDescription.innerHTML = formatPropertyDescription(descriptionText);
  }

  // 4. Setup download button with proper event handling
  if (downloadBtn) {
    // Remove any existing event listeners properly
    const events = ['click', 'touchend', 'touchstart'];
    events.forEach((event) => {
      downloadBtn.removeEventListener(event, downloadBtn._propertyHandler);
    });

    // Create new handler function
    const downloadHandler = function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Prevent double-clicks/taps
      if (this.disabled) return;
      this.disabled = true;

      // Re-enable after 1 second
      setTimeout(() => {
        this.disabled = false;
      }, 1000);

      // Use getPropertyBrochureUrl to get the correct brochure path
      const brochureUrl = getPropertyBrochureUrl(fixedProperty);
      if (brochureUrl) {
        // Check if file exists before opening
        fetch(brochureUrl, { method: 'HEAD' })
          .then((response) => {
            if (response.ok) {
              // Detect if mobile device
              const isMobile =
                /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                  navigator.userAgent
                ) || window.innerWidth < 768;

              if (isMobile) {
                // Mobile: Use download method
                const link = document.createElement('a');
                link.href = brochureUrl;
                link.target = '_blank';
                link.download = `${
                  fixedProperty.name || 'property'
                }-brochure.pdf`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              } else {
                // Desktop: Open in new tab (original behavior)
                window.open(brochureUrl, '_blank');
              }
            } else {
              throw new Error('File not found');
            }
          })
          .catch((error) => {
            console.warn('Brochure not available:', error);
            alert(
              'Brochure is not currently available. Please contact us for more information.'
            );
          });
      } else {
        console.log('No brochure available for:', fixedProperty.name);
        alert(
          'Brochure is not currently available. Please contact us for more information.'
        );
      }
    };

    // Store handler reference for cleanup
    downloadBtn._propertyHandler = downloadHandler;

    // Add event listeners for both desktop and mobile
    downloadBtn.addEventListener('click', downloadHandler);
    downloadBtn.addEventListener('touchend', downloadHandler);

    // Ensure button is focusable and has proper touch handling
    downloadBtn.style.touchAction = 'manipulation';
    downloadBtn.style.cursor = 'pointer';
  }

  // 5. First show loading spinner while we check for images

  // --- IMAGE LOADING LOGIC ---
  // If images already exist in the carousel, skip all loader and dynamic logic
  const carouselContainer = document.querySelector('.carousel-container');
  if (carouselContainer && /<img\s/i.test(carouselContainer.innerHTML)) {
    // Attach scroll event for dot updates
    if (carouselContainer && !carouselContainer._dotScrollAttached) {
      carouselContainer.addEventListener('scroll', () => {
        // Import here to avoid circular dependency
        import('./property-modal-carousel.js').then(mod => {
          if (mod.handleCarouselScroll) {
            mod.handleCarouselScroll();
          }
        });
      });
      carouselContainer._dotScrollAttached = true;
    }
    return;
  } else {
    renderCarouselContent([LOADING_SPINNER]);
  }

  // Ensure the spinner is visible for at least 800ms so users can see it
  const spinnerStartTime = Date.now();

  // 6. Attempt to load property images
  try {
    // Fetch property images asynchronously using path-aware function
    const propertyImages = await fetchPropertyImages(fixedProperty);

    // Calculate how long the spinner has been visible
    const spinnerDuration = Date.now() - spinnerStartTime;

    // If spinner hasn't been shown for at least 800ms, wait the remaining time
    if (spinnerDuration < 800) {
      await new Promise((resolve) =>
        setTimeout(resolve, 800 - spinnerDuration)
      );
    }

    // If images were found, render them in the carousel
    if (
      propertyImages &&
      propertyImages.length > 0 &&
      !propertyImages[0].includes('placeholder.jpg')
    ) {
      // For single images, we'll still use the image array but navigation will be hidden
      renderCarouselContent(propertyImages, true);

      // Additional check to ensure controls are hidden for single images
      if (propertyImages.length <= 1) {
        const carouselNavDots = document.querySelector('.carousel-nav');
        const carouselControls = document.querySelector('.carousel-controls');
        if (carouselNavDots) carouselNavDots.style.display = 'none';
        if (carouselControls) carouselControls.style.display = 'none';
      }
    } else {
      // If no images were found or only the placeholder was returned, show default placeholders
      renderCarouselContent(DEFAULT_PLACEHOLDERS);
    }
  } catch (error) {
    // Ensure the spinner is visible for at least 800ms before showing placeholders
    const spinnerDuration = Date.now() - spinnerStartTime;
    if (spinnerDuration < 800) {
      await new Promise((resolve) =>
        setTimeout(resolve, 800 - spinnerDuration)
      );
    }

    // On error, show default placeholders
    renderCarouselContent(DEFAULT_PLACEHOLDERS);
  }

  // 7. Set up responsive title handling
  setupResponsiveTitleHandling();

  // 8. Adjust text sizes after render
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      adjustDetailValueFontSizes();
    });
  });
}

/**
 * Updates the modal content with property data
 * @param {Object} property - The property data from the PropertyManager
 * @param {Function} handleResponsiveTitlePosition - Function to handle title positioning
 */
export function updateModalContent(property, handleResponsiveTitlePosition) {
  if (!property) return;

  // Render standard property content
  renderStandardProperty(property);

  // Handle responsive title positioning after content update
  if (handleResponsiveTitlePosition) {
    handleResponsiveTitlePosition();
  }
}

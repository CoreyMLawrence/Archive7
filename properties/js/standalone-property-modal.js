/**
 * Standalone Property Modal JavaScript
 * This module handles the initialization and rendering of property pages
 */

// Initialize property page with data from properties.json
document.addEventListener('DOMContentLoaded', async () => {
  try {
    console.log('Starting property page initialization...');

    // Hide modal initially to prevent FOUC
    const modal = document.querySelector('.property-modal');
    if (modal) {
      modal.style.opacity = '0';
    }

    // Fade in the modal immediately - don't wait for content
    if (modal) {
      // Add 100ms delay before starting fade-in
      setTimeout(() => {
        fadeInModal();
      }, 100);
    }

    // Try to import the property service
    let propertyManager,
      renderStandardProperty,
      setupCarouselEvents,
      setupStaticCarousel;

    try {
      const modules = await Promise.all([
        import('../../js/maps/property-service.js'),
        import('../../js/maps/modal/property-modal-renderer.js'),
        import('../../js/maps/modal/property-modal-carousel.js'),
      ]);

      propertyManager = modules[0].propertyManager;
      renderStandardProperty = modules[1].renderStandardProperty;
      setupCarouselEvents = modules[2].setupCarouselEvents;
      setupStaticCarousel = modules[2].setupStaticCarousel;

      // Initialize property manager
      await propertyManager.initialize();
      console.log('Property manager initialized');
      console.log(
        'Available properties:',
        propertyManager.properties?.length || 0
      );
    } catch (importError) {
      console.error('Failed to import modules:', importError);
      // Continue with manual loading
    }

    // Get property ID from the current folder path
    const pathParts = window.location.pathname
      .split('/')
      .filter((part) => part);
    const propertyId =
      pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];

    console.log('Current path parts:', pathParts);
    console.log('Looking for property with ID:', propertyId);

    let property = null;

    // First try to get from property service if available
    if (
      propertyManager &&
      propertyManager.properties &&
      propertyManager.properties.length > 0
    ) {
      console.log('All available properties:');
      propertyManager.properties.forEach((p) => {
        console.log(`- ID: "${p.id}", Name: "${p.name}"`);
      });

      // Find the property by ID
      property = propertyManager.properties.find((p) => p.id === propertyId);

      if (property) {
        console.log('Found property from service:', property.name);
      }
    }

    // If not found in service, try loading from properties.json directly
    if (!property) {
      console.log(
        'Property not found in service, loading from properties.json...'
      );

      try {
        const response = await fetch('../../properties.json');
        if (response.ok) {
          const data = await response.json();
          const allProperties = data.properties || [];

          // Find property by matching ID
          property = allProperties.find((p) => p.id === propertyId);

          if (property) {
            console.log('Found property from JSON:', property.name);
          } else {
            console.error('Property not found in JSON with ID:', propertyId);
            console.log(
              'Available IDs in JSON:',
              allProperties.map((p) => p.id)
            );
          }
        } else {
          console.error('Failed to load properties.json:', response.status);
        }
      } catch (jsonError) {
        console.error('Error loading properties.json:', jsonError);
      }
    }

    // Fallback: check if page defines its own property data function
    if (!property && typeof getPropertyData === 'function') {
      console.log('Using page-specific property data function as fallback');
      property = getPropertyData();
    }

    if (property) {
      console.log('Using property:', property);

      // Update page title immediately with property name
      document.title = `${property.name} - Ashton Gray`;
      console.log('Updated page title to:', document.title);

      // Also update the meta description if possible
      const metaDescription = document.querySelector(
        'meta[name="description"]'
      );
      if (metaDescription && property.description) {
        // Create a clean description from the property description
        const cleanDescription = property.description
          .replace(/•/g, '') // Remove bullet points
          .replace(/\n/g, ' ') // Replace newlines with spaces
          .trim()
          .substring(0, 160); // Limit to 160 characters for SEO
        metaDescription.setAttribute(
          'content',
          `${cleanDescription} - Ashton Gray Development`
        );
      }

      // Fix property paths for standalone page context
      property = fixPropertyPaths(property);

      // Set as active property if service is available
      if (propertyManager && propertyManager.setActiveProperty) {
        propertyManager.setActiveProperty(property);
        console.log('Set active property');
      }

      // Render the property content
      try {
        if (renderStandardProperty) {
          console.log('Starting property rendering...');
          await renderStandardProperty(property);
          console.log('Property rendered successfully');

          // For standalone pages, setup static carousel instead of dynamic rendering
          if (setupStaticCarousel) {
            setupStaticCarousel();
          }

          // Also setup carousel events for navigation
          if (setupCarouselEvents) {
            setupCarouselEvents();
            console.log('Carousel events setup');
          }
        } else {
          // Manual rendering if service unavailable
          renderPropertyManually(property);
        }

        // Setup download brochure button with proper path
        setupBrochureButton(property); // Setup contact button
        const contactBtn = document.querySelector('.modal-btn-secondary');
        if (contactBtn) {
          contactBtn.addEventListener('click', () => {
            window.location.href = '../../#contact';
          });
        }
      } catch (renderError) {
        console.error('Error rendering property:', renderError);
        renderPropertyManually(property);
        setupBrochureButton(property);
      }
    } else {
      console.error('No property found to display');
      // Set a fallback title if no property is found
      document.title = 'Property Not Found - Ashton Gray Development';
      showErrorMessage(
        'Property Not Found',
        `Could not find property with ID: ${propertyId}`
      );
    }
  } catch (error) {
    console.error('Error initializing property page:', error);
    document.title = 'Error Loading Property - Ashton Gray Development';
    showErrorMessage('Error Loading Property', error.message);
  }
});

// Fix property paths for standalone page context
function fixPropertyPaths(property) {
  const fixedProperty = { ...property };

  // Fix brochure path - remove duplicate folder paths
  if (fixedProperty.brochure) {
    // If it's already a relative path starting with ./, keep it
    if (fixedProperty.brochure.startsWith('./')) {
      // Already correct
    } else if (fixedProperty.brochure.includes('/properties/')) {
      // Extract just the filename and make it relative
      const filename = fixedProperty.brochure.split('/').pop();
      fixedProperty.brochure = `./${filename}`;
    } else {
      // Make it relative to current directory
      fixedProperty.brochure = `./${fixedProperty.brochure}`;
    }
  }

  // Fix image paths if they exist
  if (fixedProperty.images && Array.isArray(fixedProperty.images)) {
    fixedProperty.images = fixedProperty.images.map((img) => {
      if (typeof img === 'string') {
        // If path contains /properties/, we need to go up to reach the correct path
        if (img.includes('/properties/')) {
          return img.replace('/properties/', '../../properties/');
        }
        return img;
      }
      return img;
    });
  }

  return fixedProperty;
}

// Setup brochure download button
function setupBrochureButton(property) {
  const brochureBtn = document.querySelector('.modal-btn-primary');
  if (brochureBtn) {
    if (property.brochure) {
      brochureBtn.classList.remove('disabled');
      brochureBtn.addEventListener('click', (e) => {
        e.preventDefault();
        // Direct download without checking if file exists
        window.open(property.brochure, '_blank');
      });
    }
  }
}

// Manual property rendering function
function renderPropertyManually(property) {
  console.log('Rendering property manually');

  // Update title
  const titleElement = document.querySelector('.property-modal-title h2');
  if (titleElement) {
    titleElement.textContent = property.name;
  }

  // Update address
  const addressElement = document.querySelector('#property-modal-address');
  if (addressElement) {
    addressElement.textContent = property.address;
  }

  // Update description
  const descriptionElement = document.querySelector('.property-description');
  if (descriptionElement) {
    if (property.features && property.features.length > 0) {
      const featuresHTML = property.features
        .map((feature) => `<li>${feature}</li>`)
        .join('');
      descriptionElement.innerHTML = `
        <p>${property.description}</p>
        <h4 style="color: var(--white); margin-top: 1.5rem; margin-bottom: 1rem;">Key Features:</h4>
        <ul class="property-description-list">
          ${featuresHTML}
        </ul>
      `;
    } else {
      descriptionElement.textContent = property.description;
    }
  }
  movePropertyTitleForStandalone();

  // Update details
  const buildingSizeElement = document.querySelector('#property-building-size');
  if (buildingSizeElement) {
    buildingSizeElement.textContent =
      property.buildingSize || property.size || 'TBD';
  }

  const availableSpaceElement = document.querySelector(
    '#property-available-space'
  );
  if (availableSpaceElement) {
    availableSpaceElement.textContent =
      property.availableSpace || property.available_space || 'TBD';
  }

  const coTenantsElement = document.querySelector('#property-co-tenants');
  if (coTenantsElement) {
    coTenantsElement.textContent =
      property.coTenants || property.co_tenants || 'TBD';
  }

  const statusElement = document.querySelector('#property-status');
  if (statusElement) {
    statusElement.textContent =
      property.propertyStatus ||
      property.status ||
      property.availability ||
      'TBD';
  }

  // Update carousel with placeholder if no images
  const carouselContainer = document.querySelector('.carousel-container');
  if (carouselContainer) {
    if (property.images && property.images.length > 0) {
      // Render actual images
      const slidesHTML = property.images
        .map(
          (img) => `
        <div class="carousel-slide">
          <img src="${img}" alt="${property.name}" loading="lazy" />
        </div>
      `
        )
        .join('');
      carouselContainer.innerHTML = slidesHTML;

      // Add navigation dots
      const navContainer = document.querySelector('.carousel-nav');
      if (navContainer && property.images.length > 1) {
        const dotsHTML = property.images
          .map(
            (_, index) => `
          <div class="carousel-dot ${
            index === 0 ? 'active' : ''
          }" data-slide="${index}"></div>
        `
          )
          .join('');
        navContainer.innerHTML = dotsHTML;
      }
    } else {
      // Show placeholder
      carouselContainer.innerHTML = `
        <div class="carousel-slide">
          <div class="carousel-placeholder">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21,15 16,10 5,21"></polyline>
            </svg>
            <h3>Images Coming Soon</h3>
          </div>
        </div>
      `;
    }
  }
}

// Responsive title positioning for standalone property page
function movePropertyTitleForStandalone() {
  const isMobile = window.innerWidth < 1050;
  const modalHeader = document.querySelector('.property-modal-header');
  const modalDetails = document.querySelector('.property-modal-details');
  const modalTitle = document.querySelector('.property-modal-title');
  const modalMeta = document.querySelector('.property-modal-meta');

  if (!modalHeader || !modalDetails || !modalTitle) return;

  if (isMobile) {
    // Move title to header, above badge/meta
    if (!modalHeader.contains(modalTitle)) {
      modalHeader.insertBefore(modalTitle, modalMeta ? modalMeta : modalHeader.firstChild);
    }
  } else {
    // Move title back to details section if not already there
    if (!modalDetails.contains(modalTitle)) {
      modalDetails.insertBefore(modalTitle, modalDetails.firstChild);
    }
  }
}

window.addEventListener('resize', movePropertyTitleForStandalone);
// Ensure title is positioned correctly on initial load
window.addEventListener('DOMContentLoaded', movePropertyTitleForStandalone);

// Helper function to show error messages
function showErrorMessage(title, message) {
  const titleElement = document.querySelector('.property-modal-title h2');
  const descriptionElement = document.querySelector('.property-description');
  const addressElement = document.querySelector('#property-modal-address');

  if (titleElement) {
    titleElement.textContent = title;
  }

  if (addressElement) {
    addressElement.textContent = 'Error';
  }

  if (descriptionElement) {
    descriptionElement.innerHTML = `
      <p><strong>Error:</strong> ${message}</p>
      <p>Please check the browser console for more details.</p>
      <p><a href="../../#properties" style="color: var(--teal);">← Back to Properties</a></p>
    `;
  }
}

// Fade in the modal after content is loaded
function fadeInModal() {
  const modal = document.querySelector('.property-modal');
  if (modal) {
    // Use GSAP if available, otherwise use CSS transition
    if (typeof gsap !== 'undefined') {
      gsap.to(modal, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
      });
    } else {
      modal.style.transition = 'opacity 0.4s ease';
      modal.style.opacity = '1';
    }
  }
}

// Set current year in footer
document.addEventListener('DOMContentLoaded', function () {
  const currentYearElement = document.getElementById('current-year');
  if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
  }
});

// Animate the property listings button on enter and leave (iOS-inspired, elegant feedback)
document.addEventListener('DOMContentLoaded', function () {
  const btn = document.querySelector('.property-listings-btn');
  if (!btn || typeof gsap === 'undefined') return;

  const arrow = btn.querySelector('i');
  const text = btn.querySelector('span');

  // Set initial state - ensure arrow stays hidden
  gsap.set(btn, { x: -40, opacity: 0 });
  if (arrow) gsap.set(arrow, { x: -16, scale: 0.8, opacity: 0 });
  if (text) gsap.set(text, { x: -16, opacity: 0 });

  // Create a timeline for enter animation
  const enterTL = gsap.timeline();
  enterTL
    .to(btn, { x: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
    .to(
      arrow,
      { x: 7, scale: 1.18, duration: 0.32, ease: 'back.out(1.7)' },
      0.18
    )
    .to(arrow, { x: 0, scale: 1, duration: 0.18, ease: 'power1.out' }, 0.5)
    .to(text, { x: 7, opacity: 1, duration: 0.32, ease: 'back.out(1.7)' }, 0.32)
    .to(text, { x: 0, duration: 0.18, ease: 'power1.out' }, 0.6)
    // Arrow opacity - only animate once, after positioning starts
    .to(arrow, { opacity: 1, duration: 0.12 }, 0.18); // arrow fades in when positioning starts
});

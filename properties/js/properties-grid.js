// GSAP Animation Timeline
const tl = gsap.timeline();

// Properties Grid Logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Set current year in footer
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
      currentYearElement.textContent = new Date().getFullYear();
    }

    console.log('Loading properties from JSON');
    // Load properties from JSON
    const response = await fetch('../properties.json');
    if (!response.ok) {
      throw new Error('Failed to load properties');
    }

    const data = await response.json();
    const properties = data.properties || [];

    console.log('Loaded properties:', properties.length);

    // Create property grid
    createPropertyGrid(properties);

    // Notify search component that properties are loaded
    const event = new CustomEvent('propertiesLoaded', {
      detail: { properties: properties },
    });
    document.dispatchEvent(event);

    // Initialize animations regardless of cache status
    initializeAnimations();

    // Setup enhanced navigation detection for all navigation types
    setupNavigationDetection();
  } catch (error) {
    console.error('Error loading properties:', error);
    showError('Failed to load properties. Please try again later.');
  }
});

function createPropertyGrid(properties) {
  const grid = document.getElementById('properties-grid');

  if (properties.length === 0) {
    grid.innerHTML =
      '<div class="loading-spinner"><p>No properties found.</p></div>';
    return;
  }

  // Clear loading spinner
  grid.innerHTML = '';

  // Create property cards
  properties.forEach((property, index) => {
    const card = createPropertyCard(property, index);
    grid.appendChild(card);
  });
}

function createPropertyCard(property, index) {
  const card = document.createElement('a');
  card.className = 'property-card';
  // Set up anchor properties for native touch handling
  card.href = `./${property.id}/`;
  card.setAttribute('data-property-id', property.id);

  // Create image source - try 1.webp first, fallback to placeholder
  const imageSrc = `./${property.id}/1.webp`;

  // Determine badge class based on availability status
  let badgeClass = '';
  let availabilityText = property.availability;

  if (property.availability === 'Available') {
    badgeClass = 'available';
  } else if (property.availability === 'Completed') {
    badgeClass = 'completed';
  } else if (property.availability === 'Leased') {
    badgeClass = 'completed';
    availabilityText = 'Completed';
  } else if (
    ['In Development', 'Coming Soon'].includes(property.availability)
  ) {
    badgeClass = 'development';
    // Standardize text for "In Development" and "Coming Soon"
    availabilityText = 'In Development';
  }

  card.innerHTML = `
    <div class="property-card-image">
      <img src="${imageSrc}" 
           alt="${property.name}" 
           onerror="this.parentElement.innerHTML='<div class=\'property-card-placeholder\'><i class=\'fas fa-building\'></i></div>'"
           onload='this.style.opacity="1"'
           style="opacity: 0; transition: opacity 0.3s ease;">
      ${
        badgeClass
          ? `<div class="property-card-badge ${badgeClass}">${availabilityText}</div>`
          : ''
      }
    </div>
    <div class="property-card-content">
      <h3 class="property-card-title">${property.name}</h3>
      <p class="property-card-address">${property.address}</p>
    </div>
    <button class="copy-link-btn" data-property-id="${property.id}" aria-label="Copy link">
      <i class="fas fa-link"></i>
    </button>
  `;

  // Add touch-friendly event handlers
  card.addEventListener('click', (e) => {
    // Don't navigate if copy button was clicked
    if (e.target.closest('.copy-link-btn')) {
      e.preventDefault();
      return;
    }

    // Notify cache system about property navigation
    notifyPropertyNavigation(property.id);

    // Simple click feedback with native navigation
    card.style.transform = 'scale(0.98)';
    // Let the browser handle navigation naturally for better touch support
  });

  // Enhanced touch handling for better mobile experience
  let touchStartTime = 0;
  
  card.addEventListener('touchstart', (e) => {
    // Don't interfere with copy button touches
    if (e.target.closest('.copy-link-btn')) {
      return;
    }
    
    touchStartTime = Date.now();
    // Subtle touch feedback
    card.style.transform = 'scale(0.98)';
    card.style.transition = 'transform 0.1s ease';
  }, { passive: true });

  card.addEventListener('touchend', (e) => {
    // Don't interfere with copy button touches
    if (e.target.closest('.copy-link-btn')) {
      return;
    }
    
    // Reset transform
    setTimeout(() => {
      card.style.transform = '';
      card.style.transition = '';
    }, 100);
  }, { passive: true });

  card.addEventListener('touchcancel', (e) => {
    // Reset transform if touch is cancelled
    card.style.transform = '';
    card.style.transition = '';
  }, { passive: true });

  // Additional event listener specifically for copy button to ensure no navigation
  const copyButton = card.querySelector('.copy-link-btn');
  if (copyButton) {
    // Single unified click handler for copy functionality
    copyButton.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      
      // Get property ID from data attribute
      const propertyId = copyButton.getAttribute('data-property-id');
      await copyPropertyLink(e, propertyId);
    }, true); // Use capture phase to catch it early
    
    copyButton.addEventListener('touchstart', (e) => {
      e.stopPropagation();
    }, { passive: false });
    
    copyButton.addEventListener('touchend', (e) => {
      e.stopPropagation();
    }, { passive: false });
  }

  return card;
}

// Helper function to notify cache system about property navigation
function notifyPropertyNavigation(propertyId) {
  const event = new CustomEvent('propertyNavigation', {
    detail: { propertyId: propertyId },
  });
  document.dispatchEvent(event);
}

// Enhanced navigation detection for all types of navigation (including long press preview)
function setupNavigationDetection() {
  // Store navigation intent in sessionStorage for cross-page communication
  document.addEventListener('click', (e) => {
    const propertyCard = e.target.closest('a.property-card');
    if (propertyCard && !e.target.closest('.copy-link-btn')) {
      const propertyId = propertyCard.getAttribute('data-property-id');
      if (propertyId) {
        // Store the navigation intent
        sessionStorage.setItem('lastPropertyNavigation', propertyId);
        notifyPropertyNavigation(propertyId);
      }
    }
  });

  // Also catch navigation from long press preview by monitoring page visibility
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Page is being hidden, check if we have any property cards that might be navigated to
      const focusedElement = document.activeElement;
      if (
        focusedElement &&
        focusedElement.classList.contains('property-card')
      ) {
        const propertyId = focusedElement.getAttribute('data-property-id');
        if (propertyId) {
          sessionStorage.setItem('lastPropertyNavigation', propertyId);
          notifyPropertyNavigation(propertyId);
        }
      }
    }
  });
}

function initializeAnimations() {
  // Always run page-level animations

  // Simple hero fade in
  gsap.from('.properties-hero h1', {
    y: 20,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
  });

  // Animate search box
  gsap.from('.search-container', {
    y: 15,
    opacity: 0,
    duration: 0.6,
    delay: 0.2,
    ease: 'power2.out',
  });

  // Get all property cards
  const cards = document.querySelectorAll('.property-card');

  // Check if page is loaded from cache - only affect property card animations
  const isFromCache = window.IS_FROM_CACHE || false;

  if (isFromCache) {
    console.log('Skipping property card animations - page loaded from cache');
    // Make cards visible immediately without animation
    gsap.set(cards, {
      opacity: 1,
      y: 0,
    });
  } else {
    // Regular animation flow for fresh page load
    // Set initial state
    gsap.set(cards, {
      opacity: 0,
      y: 30,
    });

    // Animate cards in
    gsap.to(cards, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      delay: 0.6,
    });
  }

  // Remove scroll-triggered animations to prevent conflicts
  // Simple scroll animations can be added back if needed, but without opacity changes
}

async function copyPropertyLink(event, propertyId) {
  // Prevent any navigation or bubbling (keeping this for safety)
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();

  const button = event.currentTarget;
  const icon = button.querySelector('i');
  const propertyUrl = `${window.location.origin}${window.location.pathname}${propertyId}/`;

  // Subtle press feedback like iOS
  gsap.to(button, {
    scale: 0.92,
    duration: 0.08,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(button, {
        scale: 1,
        duration: 0.12,
        ease: 'power2.out',
      });
    },
  });

  try {
    await navigator.clipboard.writeText(propertyUrl);

    // Clean iOS-style icon transition
    gsap.to(icon, {
      scale: 0.8,
      opacity: 0,
      duration: 0.15,
      ease: 'power2.inOut',
      onComplete: () => {
        icon.className = 'fas fa-check';
        button.classList.add('copied');

        gsap.fromTo(
          icon,
          { scale: 1.2, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.2,
            ease: 'power2.out',
          }
        );
      },
    });

    // Reset button after delay
    setTimeout(() => {
      gsap.to(icon, {
        scale: 0.8,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.inOut',
        onComplete: () => {
          icon.className = 'fas fa-link';
          button.classList.remove('copied');

          gsap.fromTo(
            icon,
            { scale: 1.2, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.2,
              ease: 'power2.out',
            }
          );
        },
      });
    }, 2000);
  } catch (err) {
    console.error('Failed to copy link:', err);

    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = propertyUrl;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);

    // Same clean transition for fallback
    gsap.to(icon, {
      scale: 0.8,
      opacity: 0,
      duration: 0.15,
      ease: 'power2.inOut',
      onComplete: () => {
        icon.className = 'fas fa-check';
        button.classList.add('copied');

        gsap.fromTo(
          icon,
          { scale: 1.2, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.2,
            ease: 'power2.out',
          }
        );
      },
    });

    setTimeout(() => {
      gsap.to(icon, {
        scale: 0.8,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.inOut',
        onComplete: () => {
          icon.className = 'fas fa-link';
          button.classList.remove('copied');

          gsap.fromTo(
            icon,
            { scale: 1.2, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.2,
              ease: 'power2.out',
            }
          );
        },
      });
    }, 2000);
  }
}

function showError(message) {
  const grid = document.getElementById('properties-grid');
  grid.innerHTML = `
    <div class="loading-spinner">
      <p style="color: rgba(255, 255, 255, 0.8); font-size: 1.1rem; text-align: center;">
        ${message}
      </p>
    </div>
  `;
}

// Optimize scroll performance
let ticking = false;

function updateScrollAnimations() {
  // Update any scroll-based animations here
  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateScrollAnimations);
    ticking = true;
  }
});

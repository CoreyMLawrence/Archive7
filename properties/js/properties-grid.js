// GSAP Animation Timeline
const tl = gsap.timeline();

// Initialize the image preloader from global module
const imagePreloader = new window.PropertyImagePreloader();

// Make preloader globally accessible for the module functions
window.imagePreloader = imagePreloader;
window.globalImagePreloader = imagePreloader;

// Properties Grid Logic
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Set current year in footer
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
      currentYearElement.textContent = new Date().getFullYear();
    }

    // Load properties from JSON
    const response = await fetch('../properties.json');
    if (!response.ok) {
      throw new Error('Failed to load properties');
    }

    const data = await response.json();
    const properties = data.properties || [];

    // Create property grid
    createPropertyGrid(properties);

    // Initialize image preloading after grid is created
    imagePreloader.init(properties);

    // Notify search component that properties are loaded
    const event = new CustomEvent('propertiesLoaded', {
      detail: { properties: properties },
    });
    document.dispatchEvent(event);

    // Initialize animations regardless of cache status
    initializeAnimations();

    // Listen for cache clear events to reset the grid
    document.addEventListener('cacheCleared', () => {
      // Reset any grid-specific state if needed
      console.log('🔄 Grid cache cleared - resetting state');
    });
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
  card.href = `./${property.id}/`;
  // Remove initial inline styles - let GSAP handle them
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

  // Check if image is already preloaded to reduce loading effects
  const isPreloaded = imagePreloader.isImagePreloaded(imageSrc);
  const imageOpacity = isPreloaded ? '1' : '0';
  const transitionStyle = isPreloaded ? '' : 'transition: opacity 0.3s ease;';

  card.innerHTML = `
    <div class="property-card-image">
      <img src="${imageSrc}" 
           alt="${property.name}" 
           onerror="this.parentElement.innerHTML='<div class=\'property-card-placeholder\'><i class=\'fas fa-building\'></i></div>'"
           onload="handleImageLoad(this, '${property.id}')"
           style="opacity: ${imageOpacity}; ${transitionStyle}"
           data-property-id="${property.id}"
           data-preloaded="${isPreloaded}">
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
    <button class="copy-link-btn" onclick="copyPropertyLink(event, '${
      property.id
    }')" aria-label="Copy link" type="button">
      <i class="fas fa-link"></i>
    </button>
  `;

  // Handle click events
  card.addEventListener('click', (e) => {
    // Don't navigate if copy button was clicked
    if (e.target.closest('.copy-link-btn')) {
      e.preventDefault();
      return;
    }

    // Notify cache system about property navigation
    const event = new CustomEvent('propertyNavigation', {
      detail: { propertyId: property.id },
    });
    document.dispatchEvent(event);

    // Simple click feedback
    card.style.transform = 'scale(0.98)';
  });

  return card;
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

  // Get all property cards
  const cards = document.querySelectorAll('.property-card');

  // Check if page is loaded from cache - only affect property card animations
  // Wait a bit to ensure cache state is properly set
  setTimeout(() => {
    const isFromCache = window.IS_FROM_CACHE || false;

    if (isFromCache) {
      // Make cards visible immediately without animation (cache hit)
      gsap.set(cards, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
      });
    } else {
      // Regular animation flow for fresh page load (cache miss)
      gsap.set(cards, {
        y: 30,
        scale: 0.95,
        autoAlpha: 0,
      });

      // Calculate grid layout for row-based animations
      const gridContainer = document.querySelector('.properties-grid');
      if (!gridContainer || !cards.length) {
        gsap.to(cards, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power2.out',
          delay: 0.6,
        });
        return;
      }

      // Calculate cards per row
      const containerWidth = gridContainer.getBoundingClientRect().width;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(
        getComputedStyle(gridContainer).columnGap ||
          getComputedStyle(gridContainer).gridColumnGap ||
          20
      );

      const cardsPerRow = Math.max(
        1,
        Math.floor((containerWidth + gap) / (cardWidth + gap))
      );

      // Group cards by row
      const rowGroups = [];
      for (let i = 0; i < cards.length; i += cardsPerRow) {
        rowGroups.push(Array.from(cards).slice(i, i + cardsPerRow));
      }

      // Animate rows with optimized timing
      const CARD_THRESHOLD = 30;

      if (cards.length > CARD_THRESHOLD) {
        // Fast animation for large sets
        const visibleRowCount = 4;

        // Animate first few rows with stagger
        for (let i = 0; i < Math.min(visibleRowCount, rowGroups.length); i++) {
          const row = rowGroups[i];
          const staggerTime = 0.06 * Math.pow(0.6, i);

          gsap.to(row, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.4,
            stagger: staggerTime,
            ease: 'power2.out',
            delay: 0.4 + i * 0.015,
          });
        }

        // Reveal remaining rows quickly
        if (rowGroups.length > visibleRowCount) {
          const remainingCards = [];
          for (let i = visibleRowCount; i < rowGroups.length; i++) {
            remainingCards.push(...rowGroups[i]);
          }

          gsap.to(remainingCards, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: 'power2.out',
            delay: 1.2,
          });
        }
      } else {
        // Normal animation for smaller sets
        rowGroups.forEach((row, rowIndex) => {
          const staggerTime = rowIndex < 8 ? 0.06 * Math.pow(0.7, rowIndex) : 0;
          const rowDelay = 0.4 + rowIndex * 0.02;

          gsap.to(row, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: Math.max(0.3, 0.5 - rowIndex * 0.02),
            stagger: staggerTime,
            ease: 'power2.out',
            delay: rowDelay,
          });
        });
      }
    }
  }, 50); // Small delay to ensure cache state is set

  // Add resize handler to recalculate grid layout if needed
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Only recalculate if cards are visible and not from cache
      const cards = document.querySelectorAll('.property-card');
      const isFromCache = window.IS_FROM_CACHE || false;

      if (!isFromCache && cards.length > 0) {
        // Get current visibility state
        const firstCard = cards[0];
        const computedStyle = window.getComputedStyle(firstCard);
        const isVisible =
          computedStyle.opacity !== '0' &&
          computedStyle.visibility !== 'hidden';

        // If cards are already visible, no need to re-animate
        if (isVisible) {
          // Just ensure they stay visible with proper layout
          gsap.set(cards, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
          });
        }
      }
    }, 250);
  });
}

async function copyPropertyLink(event, propertyId) {
  event.stopPropagation();
  event.preventDefault();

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

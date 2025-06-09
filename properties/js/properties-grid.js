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

    // Initialize image preloading after grid is created
    imagePreloader.init(properties);

    // Notify search component that properties are loaded
    const event = new CustomEvent('propertiesLoaded', {
      detail: { properties: properties },
    });
    document.dispatchEvent(event);

    // Initialize animations regardless of cache status
    initializeAnimations();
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
      autoAlpha: 1,
      y: 0,
      scale: 1,
    });
  } else {
    // Regular animation flow for fresh page load
    // Use transform-based animation to avoid image loading issues
    gsap.set(cards, {
      y: 30,
      scale: 0.95,
      autoAlpha: 0, // This sets both opacity and visibility
    });

    // Calculate grid layout to get row-based animations
    const gridContainer = document.querySelector('.properties-grid');
    if (!gridContainer || !cards.length) {
      // Fallback to traditional animation if no grid or cards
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

    // Determine cards per row (computed style) - get width of container and first card
    const containerWidth = gridContainer.getBoundingClientRect().width;
    const cardStyle = getComputedStyle(cards[0]);
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(
      getComputedStyle(gridContainer).columnGap ||
        getComputedStyle(gridContainer).gridColumnGap ||
        20
    ); // fallback gap

    // Calculate how many cards per row (approximately)
    const cardsPerRow = Math.max(
      1,
      Math.floor((containerWidth + gap) / (cardWidth + gap))
    );
    console.log(
      `Cards per row: ${cardsPerRow}, Container width: ${containerWidth}px, Card width: ${cardWidth}px`
    );

    // Group cards by row
    const rowGroups = [];
    for (let i = 0; i < cards.length; i += cardsPerRow) {
      rowGroups.push(Array.from(cards).slice(i, i + cardsPerRow));
    }

    // Create decreasing stagger times for each row
    const initialStagger = 0.06; // initial stagger time (slightly reduced)
    const minStagger = 0; // minimum stagger time (immediate for later rows)
    const maxRows = Math.min(rowGroups.length, 8); // Only animate first 8 rows with staggering

    // Fast reveal optimization for large property sets
    const CARD_THRESHOLD = 30; // If more than this many cards, use faster animation

    if (cards.length > CARD_THRESHOLD) {
      console.log(
        `Large property set detected (${cards.length} cards). Using optimized animation.`
      );

      // For large sets, only animate the first few rows with stagger
      const visibleRowCount = 4; // Only animate first 4 rows with stagger
      const fastRevealDelay = 1.2; // When to reveal all remaining cards

      // Animate first few rows with stagger
      for (let i = 0; i < Math.min(visibleRowCount, rowGroups.length); i++) {
        const row = rowGroups[i];
        const staggerTime = initialStagger * Math.pow(0.6, i); // Faster decay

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

      // Then reveal all remaining rows at once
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
          delay: fastRevealDelay,
        });
      }
    } else {
      // Normal animation for smaller sets - animate each row with progressively shorter staggers
      rowGroups.forEach((row, rowIndex) => {
        // Exponential decrease in stagger time (faster falloff)
        let staggerTime = initialStagger;

        if (rowIndex < maxRows) {
          const factor = Math.pow(0.7, rowIndex); // Exponential decay factor
          staggerTime = minStagger + (initialStagger - minStagger) * factor;
        } else {
          staggerTime = 0; // No stagger for rows beyond maxRows
        }

        // Optimized delay calculation
        // Shorter base delay and smaller increments for subsequent rows
        const baseDelay = 0.4; // Reduced from 0.6
        const rowDelay = baseDelay + rowIndex * 0.02; // Smaller increment per row

        gsap.to(row, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: Math.max(0.3, 0.5 - rowIndex * 0.02), // Slightly reduced duration for later rows
          stagger: staggerTime,
          ease: 'power2.out',
          delay: rowDelay,
        });
      });
    }
  }

  // Remove scroll-triggered animations to prevent conflicts
  // Simple scroll animations can be added back if needed, but without opacity changes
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

// Initialize intersection observer after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Wait a bit for the grid to be created
  setTimeout(() => {
    // Use the global function from the module
    window.setupIntersectionObserver();
  }, 500);
});

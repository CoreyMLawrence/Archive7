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

    // Clear cache on hard refresh (Ctrl+Shift+R) or if performance navigation type indicates reload
    const isHardRefresh =
      performance.navigation.type === performance.navigation.TYPE_RELOAD ||
      performance.getEntriesByType('navigation')[0]?.type === 'reload';

    if (isHardRefresh) {
      sessionStorage.removeItem('properties-cache');
      console.log('Cache cleared due to hard refresh');
    }

    // Check for cached properties first
    const cachedProperties = sessionStorage.getItem('properties-cache');
    let properties = [];
    let isFromCache = false;

    if (cachedProperties) {
      console.log('Using cached properties');
      properties = JSON.parse(cachedProperties);
      isFromCache = true;
    } else {
      console.log('Loading properties from JSON');
      // Load properties from JSON
      const response = await fetch('../properties.json');
      if (!response.ok) {
        throw new Error('Failed to load properties');
      }

      const data = await response.json();
      properties = data.properties || [];

      // Cache the properties
      sessionStorage.setItem('properties-cache', JSON.stringify(properties));
    }

    console.log('Loaded properties:', properties.length);

    // Create property grid
    createPropertyGrid(properties);

    // Initialize GSAP animations - skip if from cache
    initializeAnimations(isFromCache);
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
  const card = document.createElement('div');
  card.className = 'property-card';
  // Remove initial inline styles - let GSAP handle them
  card.setAttribute('data-property-id', property.id);

  // Create image source - try 1.webp first, fallback to placeholder
  const imageSrc = `./${property.id}/1.webp`;

  card.innerHTML = `
    <div class="property-card-image">
      <img src="${imageSrc}" 
           alt="${property.name}" 
           onerror="this.parentElement.innerHTML='<div class=\'property-card-placeholder\'><i class=\'fas fa-building\'></i></div>'"
           onload='this.style.opacity="1"'
           style="opacity: 0; transition: opacity 0.3s ease;">
    </div>
    <div class="property-card-content">
      <h3 class="property-card-title">${property.name}</h3>
      <p class="property-card-address">${property.address}</p>
    </div>
    <button class="copy-link-btn" onclick="copyPropertyLink(event, '${property.id}')" aria-label="Copy link">
      <i class="fas fa-link"></i>
    </button>
    <div class="copy-feedback" id="copy-feedback-${property.id}">
      <i class="fas fa-check"></i>
      <span>Link copied!</span>
    </div>
  `;

  // Add click handler for navigation
  card.addEventListener('click', (e) => {
    // Don't navigate if copy button was clicked
    if (e.target.closest('.copy-link-btn')) {
      return;
    }

    // Simple click feedback
    card.style.transform = 'scale(0.98)';
    setTimeout(() => {
      window.location.href = `./${property.id}/`;
    }, 150);
  });

  return card;
}

function initializeAnimations(skipAnimations = false) {
  if (skipAnimations) {
    // Set everything to final state immediately
    gsap.set('.properties-hero h1', { y: 0, opacity: 1 });
    gsap.set('.properties-hero p', { y: 0, opacity: 1 });
    gsap.set('.property-card', { opacity: 1, y: 0 });
    return;
  }

  // Simple hero fade in
  gsap.from('.properties-hero h1', {
    y: 20,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
  });

  gsap.from('.properties-hero p', {
    y: 15,
    opacity: 0,
    duration: 0.6,
    delay: 0.2,
    ease: 'power2.out',
  });

  // Set initial state for all cards and animate them in
  const cards = document.querySelectorAll('.property-card');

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
    delay: 0.4,
  });

  // Remove scroll-triggered animations to prevent conflicts
  // Simple scroll animations can be added back if needed, but without opacity changes
}

async function copyPropertyLink(event, propertyId) {
  event.stopPropagation();

  const button = event.currentTarget;
  const icon = button.querySelector('i');
  const propertyUrl = `${window.location.origin}${window.location.pathname}${propertyId}/`;
  const feedback = document.getElementById(`copy-feedback-${propertyId}`);

  try {
    await navigator.clipboard.writeText(propertyUrl);

    // Visual feedback on button
    icon.className = 'fas fa-check';
    button.classList.add('copied');

    // Show card-specific notification
    showCopyFeedback(feedback);

    // Reset button after delay
    setTimeout(() => {
      icon.className = 'fas fa-link';
      button.classList.remove('copied');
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

    showCopyFeedback(feedback);
  }
}

function showCopyFeedback(feedbackElement) {
  // Show with GSAP animation
  gsap.set(feedbackElement, {
    scale: 0.8,
    opacity: 0,
    display: 'flex',
  });

  gsap.to(feedbackElement, {
    scale: 1,
    opacity: 1,
    duration: 0.3,
    ease: 'back.out(1.7)',
  });

  // Hide after delay
  setTimeout(() => {
    gsap.to(feedbackElement, {
      scale: 0.8,
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        feedbackElement.style.display = 'none';
      },
    });
  }, 2000);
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

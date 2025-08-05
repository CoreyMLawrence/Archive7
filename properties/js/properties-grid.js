// GSAP Animation Timeline
const tl = gsap.timeline();

// Initialize the image preloader from global module
const imagePreloader = new window.PropertyImagePreloader();

// Make preloader globally accessible for the module functions
window.imagePreloader = imagePreloader;
window.globalImagePreloader = imagePreloader;

// Robust function to get the best thumbnail for a property
async function getPropertyThumbnail(propertyId) {
  try {
    console.log(`🔍 Looking for thumbnail for property: ${propertyId}`);

    // Look for image files in order of preference: webp, jpg, png
    const imageExtensions = ['webp', 'jpg', 'jpeg', 'png'];
    let bestImage = null;

    // Check for numbered image files (1.webp, 2.webp, etc.)
    // Start with the most common files first for better performance
    for (let i = 1; i <= 3; i++) {
      // Check first 3 files only
      for (const ext of imageExtensions) {
        const imagePath = `./${propertyId}/${i}.${ext}`;
        try {
          const response = await fetch(imagePath, { method: 'HEAD' });
          if (response.ok) {
            bestImage = imagePath;
            console.log(`✅ Found image: ${imagePath}`);
            break;
          }
        } catch (e) {
          // Continue to next extension
        }
      }
      if (bestImage) break;
    }

    // If we found an image, use it
    if (bestImage) {
      return bestImage;
    }

    console.log(`📹 No images found for ${propertyId}, looking for videos...`);

    // If no images found, look for video files to generate thumbnail
    const videoExtensions = ['mp4', 'webm', 'mov'];
    let videoFile = null;

    // Check for numbered video files
    // Start with the most common files first for better performance
    for (let i = 1; i <= 3; i++) {
      // Check first 3 files only
      for (const ext of videoExtensions) {
        const videoPath = `./${propertyId}/${i}.${ext}`;
        try {
          const response = await fetch(videoPath, { method: 'HEAD' });
          if (response.ok) {
            videoFile = videoPath;
            console.log(`✅ Found video: ${videoPath}`);
            break;
          }
        } catch (e) {
          // Continue to next extension
        }
      }
      if (videoFile) break;
    }

    // If we found a video, create a thumbnail
    if (videoFile) {
      console.log(`🎬 Creating thumbnail from video: ${videoFile}`);
      return await createVideoThumbnail(videoFile, propertyId);
    }

    console.log(`⚠️ No media found for ${propertyId}, using fallback`);
    // Final fallback to hardcoded 1.webp
    return `./${propertyId}/1.webp`;
  } catch (error) {
    console.warn(`❌ Failed to get thumbnail for ${propertyId}:`, error);
    // Fallback to hardcoded 1.webp
    return `./${propertyId}/1.webp`;
  }
}

// Function to create video thumbnail using canvas
async function createVideoThumbnail(videoPath, propertyId) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.preload = 'metadata';

    video.onloadedmetadata = () => {
      // Seek to 1 second or 25% of video duration, whichever is shorter
      const seekTime = Math.min(1, video.duration * 0.25);
      video.currentTime = seekTime;
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Use higher resolution for better quality
        const maxWidth = 800; // Increased from 400 for better quality
        const aspectRatio = video.videoWidth / video.videoHeight;
        const width = Math.min(maxWidth, video.videoWidth);
        const height = width / aspectRatio;

        // Set canvas size with device pixel ratio for crisp rendering
        const devicePixelRatio = window.devicePixelRatio || 1;
        canvas.width = width * devicePixelRatio;
        canvas.height = height * devicePixelRatio;

        // Scale the context to account for device pixel ratio
        ctx.scale(devicePixelRatio, devicePixelRatio);

        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw video frame to canvas at full quality
        ctx.drawImage(video, 0, 0, width, height);

        // Convert to data URL with higher quality
        const thumbnailUrl = canvas.toDataURL('image/webp', 0.95); // Increased quality from 0.8

        // Clean up
        video.remove();
        canvas.remove();

        resolve(thumbnailUrl);
      } catch (error) {
        console.warn(`Failed to create thumbnail for ${propertyId}:`, error);
        // Fallback to hardcoded 1.webp
        resolve(`./${propertyId}/1.webp`);
      }
    };

    video.onerror = () => {
      console.warn(`Failed to load video for thumbnail: ${videoPath}`);
      video.remove();
      resolve(`./${propertyId}/1.webp`);
    };

    video.src = videoPath;
  });
}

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
    await createPropertyGrid(properties);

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
      // Ensure IS_FROM_CACHE is false so animations always play
      window.IS_FROM_CACHE = false;
      // Re-run animations to ensure search box animates
      initializeAnimations();
    });
  } catch (error) {
    console.error('Error loading properties:', error);
    showError('Failed to load properties. Please try again later.');
  }
});

async function createPropertyGrid(properties) {
  const grid = document.getElementById('properties-grid');

  if (properties.length === 0) {
    grid.innerHTML =
      '<div class="loading-spinner"><p>No properties found.</p></div>';
    return;
  }

  // Clear loading spinner
  grid.innerHTML = '';

  // Create property cards asynchronously
  for (let i = 0; i < properties.length; i++) {
    const property = properties[i];
    const card = await createPropertyCard(property, i);
    grid.appendChild(card);
  }
}

async function createPropertyCard(property, index) {
  const card = document.createElement('a');
  card.className = 'property-card';
  card.href = `./${property.id}/`;
  // Remove initial inline styles - let GSAP handle them
  card.setAttribute('data-property-id', property.id);

  // Get the best thumbnail for this property
  let imageSrc;
  try {
    imageSrc = await getPropertyThumbnail(property.id);
  } catch (error) {
    console.warn(`Failed to get thumbnail for ${property.id}:`, error);
    imageSrc = `./${property.id}/1.webp`; // Fallback
  }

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
    force3D: true,
  });

  // Get all property cards
  const cards = document.querySelectorAll('.property-card');

  setTimeout(() => {
    const isFromCache = window.IS_FROM_CACHE || false;

    if (isFromCache) {
      gsap.set(cards, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        clearProps: 'transform,opacity',
        force3D: true,
      });
    } else {
      gsap.set(cards, {
        y: 30,
        scale: 0.95,
        autoAlpha: 0,
        force3D: true,
      });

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
          force3D: true,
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

      // --- Optimized Timeline Animation ---
      tl.clear();
      // Animate only the first row with stagger, using force3D for GPU
      if (rowGroups.length > 0) {
        tl.to(rowGroups[0], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          force3D: true,
        });
      }
      // Fade in the rest of the cards as a group (no stagger/scale)
      if (rowGroups.length > 1) {
        const rest = rowGroups.slice(1).flat();
        tl.to(
          rest,
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.35,
            ease: 'power2.out',
            force3D: true,
          },
          '>-0.1'
        ); // start just after first row
      }
      // After cards, animate the search bar (pulse effect)
      tl.add(() => {
        const searchBox = document.querySelector('.search-box');
        if (searchBox && window.gsap) {
          // Pulse effect: scale up then back
          gsap.fromTo(
            searchBox,
            {
              scale: 1,
              y: 0,
              force3D: true,
            },
            {
              scale: 1.04,
              y: -2,
              duration: 0.22,
              ease: 'power2.out',
              force3D: true,
              onComplete: () => {
                gsap.to(searchBox, {
                  scale: 1,
                  y: 0,
                  duration: 0.18,
                  ease: 'power2.out',
                  force3D: true,
                });
              },
            }
          );
        }
      });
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
            clearProps: 'transform,opacity',
            force3D: true,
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

/**
 * @fileoverview Property Modal Carousel - handles carousel functionality for property modals
 * Contains all carousel-related logic including navigation, rendering, and event handling
 */

// Import the fullscreen functionality
import { initFullscreenCarousel } from './carousel-fullscreen.js';

// Module-level state variables
let activeCarouselIndex = 0;

// Add a new variable to track if navigation is from button press
let isButtonNavigation = false;

/**
 * Default carousel placeholders for standard properties
 */
export const DEFAULT_PLACEHOLDERS = [
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>`,
    title: 'Property Image',
  },
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <path d="M10 8l6 4-6 4z"/>
          </svg>`,
    title: 'Property Video',
  },
  {
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <path d="M7 13l3 3 7-7"/>
          </svg>`,
    title: 'Property Analytics',
  },
];

/**
 * Loading spinner for carousel while images are being fetched
 */
export const LOADING_SPINNER = {
  icon: `<div class="carousel-spinner">
          <svg class="spinner-svg" viewBox="0 0 50 50">
            <circle class="spinner-circle" cx="25" cy="25" r="20" fill="none" stroke-width="4"></circle>
          </svg>
        </div>`,
  title: 'Loading Images...',
};

/**
 * Check if a file is a video based on its extension
 * @param {string} filePath - The file path to check
 * @returns {boolean} - True if the file is a video
 */
function isVideoFile(filePath) {
  if (!filePath) return false;
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
  const lowerPath = filePath.toLowerCase();
  return videoExtensions.some((ext) => lowerPath.endsWith(ext));
}

/**
 * Create and render carousel content
 * @param {Array} items - Array of carousel items to render
 * @param {boolean} isImageArray - Whether the items are direct image paths
 */
export function renderCarouselContent(items, isImageArray = false) {
  const carouselContainer = document.querySelector('.carousel-container');
  const carouselNavDots = document.querySelector('.carousel-nav');
  const carouselControls = document.querySelector('.carousel-controls');

  if (!carouselContainer || !carouselNavDots) return;

  // Clear existing content
  carouselContainer.innerHTML = '';
  carouselNavDots.innerHTML = '';

  // Hide or show navigation based on item count
  if (items.length <= 1) {
    // Hide navigation for single images
    if (carouselNavDots) carouselNavDots.style.display = 'none';
    if (carouselControls) carouselControls.style.display = 'none';
  } else {
    // Show navigation for multiple images
    if (carouselNavDots) carouselNavDots.style.display = '';
    if (carouselControls) carouselControls.style.display = '';

    // Set dot count CSS variable
    carouselNavDots.style.setProperty('--dot-count', items.length);
  }

  // Create slides and dots
  items.forEach((item, index) => {
    // Create slide
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.dataset.index = index;

    if (isImageArray) {
      // Check if this is a video file
      if (isVideoFile(item)) {
        // Create video element
        const video = document.createElement('video');
        video.src = item;
        video.alt = 'Property Video ' + (index + 1);
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.controls = true; // Show standard HTML5 controls

        slide.appendChild(video);
      } else {
        // For image files
        const img = document.createElement('img');
        img.src = item;
        img.alt = 'Property Image ' + (index + 1);
        slide.appendChild(img);
      }
    } else {
      // For placeholder items
      slide.innerHTML = `
        <div class="carousel-placeholder">
          ${item.icon}
          <h3>${item.title}</h3>
        </div>
      `;
    }

    carouselContainer.appendChild(slide);

    // Only create dots if there are multiple items
    if (items.length > 1) {
      // Create dot
      const dot = document.createElement('span');
      dot.className = 'carousel-dot' + (index === 0 ? ' active' : '');
      dot.dataset.index = index;

      // Add event listener to dot
      dot.addEventListener('click', () => {
        showCarouselSlide(index);
      });

      carouselNavDots.appendChild(dot);
    }
  });

  // Reset active carousel index
  activeCarouselIndex = 0;

  // Add scroll event listener to update active dot only if multiple items
  if (items.length > 1) {
    carouselContainer.addEventListener('scroll', handleCarouselScroll);
  }
}

/**
 * Handle carousel scroll events to update the active dot
 */
export function handleCarouselScroll() {
  const container = document.querySelector('.carousel-container');
  if (!container) return;

  // If button navigation is in progress, don't update dots
  if (isButtonNavigation) return;

  // Calculate which slide is most visible
  const slideWidth = container.offsetWidth;
  const scrollPosition = container.scrollLeft;

  // Calculate the current position as a decimal (e.g., 1.3 means between slide 1 and 2)
  const currentPosition = scrollPosition / slideWidth;

  // The slide that's most visible
  const slideIndex = Math.round(currentPosition);

  // Update active carousel index and dots
  if (activeCarouselIndex !== slideIndex) {
    updateActiveCarouselDot(slideIndex);
    activeCarouselIndex = slideIndex;

    // Auto-play video if the new active slide contains a video
    autoPlayActiveVideo(slideIndex);
  }

  // Also update dots to show transition between slides
  updateCarouselDotsProgress(currentPosition);
}

/**
 * Auto-play video in the active slide
 * @param {number} slideIndex - The index of the active slide
 */
function autoPlayActiveVideo(slideIndex) {
  const slides = document.querySelectorAll('.carousel-slide');
  if (!slides[slideIndex]) return;

  const activeSlide = slides[slideIndex];
  const video = activeSlide.querySelector('video');

  if (video) {
    // Pause all other videos first
    document.querySelectorAll('.carousel-slide video').forEach((v) => {
      if (v !== video) {
        v.pause();
      }
    });

    // Auto-play the active video
    video.play().catch((error) => {
      console.log('Auto-play prevented by browser:', error);
    });
  }
}

/**
 * Updates the dots to show progress between slides
 * @param {number} position - The current scroll position as a decimal
 */
export function updateCarouselDotsProgress(position) {
  const dots = document.querySelectorAll('.carousel-dot');
  if (!dots.length) return;

  const currentIndex = Math.floor(position);
  const nextIndex = Math.min(currentIndex + 1, dots.length - 1);
  const progressToNext = position - currentIndex;

  // Reset all dots to standard opacity
  dots.forEach((dot) => {
    dot.style.opacity = '0.4';
    // Remove any transform styles to keep dot sizes consistent
    dot.style.transform = '';
  });

  // Make active dot and next dot responsive to scroll position
  if (dots[currentIndex]) {
    // Current dot fades out as we scroll away
    dots[currentIndex].style.opacity = String(1 - 0.6 * progressToNext);
  }

  if (dots[nextIndex] && nextIndex !== currentIndex) {
    // Next dot fades in as we scroll toward it
    dots[nextIndex].style.opacity = String(0.4 + 0.6 * progressToNext);
  }
}

/**
 * Updates the active dot in the carousel navigation
 * @param {number} index - The index of the active slide
 */
export function updateActiveCarouselDot(index) {
  const dots = document.querySelectorAll('.carousel-dot');

  dots.forEach((dot, i) => {
    if (i === index) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

/**
 * Navigate carousel to previous or next slide
 * @param {number} direction - Direction to navigate (-1 for prev, 1 for next)
 */
export function navigateCarousel(direction) {
  const container = document.querySelector('.carousel-container');
  const slides = document.querySelectorAll('.carousel-slide');

  if (!container || !slides.length) return;

  // Calculate new index with wrap-around
  const newIndex =
    (activeCarouselIndex + direction + slides.length) % slides.length;

  // Mark that this is button navigation
  isButtonNavigation = true;

  // Start the carousel movement but delay dot updates
  container.scrollTo({
    left: newIndex * container.offsetWidth,
    behavior: 'smooth',
  });

  // After 250ms, update the dots and active index
  setTimeout(() => {
    updateActiveCarouselDot(newIndex);
    updateCarouselDotsProgress(newIndex);
    activeCarouselIndex = newIndex;
    isButtonNavigation = false;
  }, 50);
}

/**
 * Show a specific carousel slide
 * @param {number} index - The slide index to show
 */
export function showCarouselSlide(index) {
  const container = document.querySelector('.carousel-container');
  const slides = document.querySelectorAll('.carousel-slide');

  if (!container || !slides.length || index < 0 || index >= slides.length)
    return;

  // For dot navigation, handle like button navigation
  isButtonNavigation = true;

  // Calculate scroll position
  const slideWidth = container.offsetWidth;
  const scrollPosition = index * slideWidth;

  // Smooth scroll to the target slide
  container.scrollTo({
    left: scrollPosition,
    behavior: 'smooth',
  });

  // After 250ms, update dots and auto-play video
  setTimeout(() => {
    updateActiveCarouselDot(index);
    updateCarouselDotsProgress(index);
    activeCarouselIndex = index;
    isButtonNavigation = false;

    // Auto-play video in the new active slide
    autoPlayActiveVideo(index);
  }, 250);
}

/**
 * Setup carousel event listeners
 * @param {Object} options - Configuration options
 * @param {Function} options.navigatePrev - Function to call for previous slide
 * @param {Function} options.navigateNext - Function to call for next slide
 */
export function setupCarouselEvents({ navigatePrev, navigateNext } = {}) {
  const carouselPrev = document.querySelector('.carousel-prev');
  const carouselNext = document.querySelector('.carousel-next');

  if (carouselPrev) {
    carouselPrev.addEventListener('click', () => {
      if (navigatePrev) {
        navigatePrev();
      } else {
        navigateCarousel(-1);
      }
    });
  }

  if (carouselNext) {
    carouselNext.addEventListener('click', () => {
      if (navigateNext) {
        navigateNext();
      } else {
        navigateCarousel(1);
      }
    });
  }

  // Initialize fullscreen functionality
  initFullscreenCarousel();
}

/**
 * Get the currently active carousel index
 * @returns {number} The current active index
 */
export function getActiveCarouselIndex() {
  return activeCarouselIndex;
}

/**
 * Reset the carousel to the first slide
 */
export function resetCarousel() {
  // Don't use delayed update for reset
  isButtonNavigation = false;
  showCarouselSlide(0);
}

/**
 * Setup static carousel (for standalone property pages with pre-rendered HTML)
 * This function handles carousels where the slides and dots are already in the HTML
 */
export function setupStaticCarousel() {
  const carouselContainer = document.querySelector('.carousel-container');
  const carouselNavDots = document.querySelector('.carousel-nav');
  const carouselControls = document.querySelector('.carousel-controls');
  const existingDots = document.querySelectorAll('.carousel-dot');
  const existingSlides = document.querySelectorAll('.carousel-slide');

  if (!carouselContainer || !carouselNavDots || !existingDots.length) return;

  // Hide or show navigation based on item count
  if (existingSlides.length <= 1) {
    // Hide navigation for single images
    if (carouselNavDots) carouselNavDots.style.display = 'none';
    if (carouselControls) carouselControls.style.display = 'none';
    console.log('Single image detected - hiding controls and dots');
  } else {
    // Show navigation for multiple images
    if (carouselNavDots) carouselNavDots.style.display = '';
    if (carouselControls) carouselControls.style.display = '';

    // Set dot count CSS variable for responsive container width
    carouselNavDots.style.setProperty('--dot-count', existingSlides.length);

    // Add click event listeners to existing dots
    existingDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showCarouselSlide(index);
      });
    });

    // Add scroll event listener to update active dot
    carouselContainer.addEventListener('scroll', handleCarouselScroll);
  }

  // Reset active carousel index
  activeCarouselIndex = 0;
}

/**
 * Make carousel functions accessible to other modules
 */
// Make carousel functions available globally
window.propertyCarouselModule = {
  getActiveCarouselIndex,
  showCarouselSlide,
  navigateCarousel,
  updateActiveCarouselDot,
  setupCarouselEvents,
  setupStaticCarousel,
};

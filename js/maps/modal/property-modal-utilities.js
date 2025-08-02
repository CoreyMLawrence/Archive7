/**
 * @fileoverview Property Modal Utilities - small helper functions for the property modal
 */

import { propertyManager } from '../property-service.js';

/**
 * Handles responsive title positioning - moves title to header on mobile
 */
export function handleResponsiveTitlePosition() {
  const isMobile = window.innerWidth < 1050;
  const modalHeader = document.querySelector('.property-modal-header');
  const modalTitle = document.querySelector('.property-modal-title');
  const modalMeta = document.querySelector('.property-modal-meta');
  const modalDetails = document.querySelector('.property-modal-details');

  if (!modalHeader || !modalTitle) return;

  // Batch all DOM operations to prevent forced reflow
  const batchDOMOperations = () => {
    // First clean up any previous title placement to prevent duplicates
    const headerTitle = document.querySelector(
      '.property-modal-header .property-modal-title'
    );
    const detailsTitle = document.querySelector(
      '.property-modal-details .property-modal-title'
    );

    if (headerTitle && modalTitle !== headerTitle) {
      headerTitle.remove();
    }

    if (detailsTitle && modalTitle !== detailsTitle) {
      detailsTitle.remove();
    }

    // Position the title based on screen size
    if (isMobile) {
      // For mobile: Move title to header
      if (
        !document.querySelector('.property-modal-header .property-modal-title')
      ) {
        modalHeader.insertBefore(modalTitle, modalMeta.nextSibling);
      }
    } else {
      // For desktop: Ensure title is in original position
      if (
        modalDetails &&
        !modalDetails.querySelector('.property-modal-title')
      ) {
        modalDetails.insertBefore(modalTitle, modalDetails.firstChild);
      }
    }
  };

  // Execute all DOM operations in a single batch
  batchDOMOperations();
}

/**
 * Sets up responsive title positioning with window resize handling
 */
export function setupResponsiveTitleHandling() {
  // Initial positioning
  handleResponsiveTitlePosition();

  // Clean up existing listener if any
  if (window._titleResizeHandler) {
    window.removeEventListener('resize', window._titleResizeHandler);
  }

  // Create debounced resize handler
  window._titleResizeHandler = debounce(() => {
    handleResponsiveTitlePosition();
  }, 100);

  // Add resize listener
  window.addEventListener('resize', window._titleResizeHandler);

  return () => {
    // Return cleanup function
    if (window._titleResizeHandler) {
      window.removeEventListener('resize', window._titleResizeHandler);
    }
  };
}

/**
 * Adjusts font sizes for detail values based on content and container
 */
export function adjustDetailValueFontSizes() {
  const detailValues = document.querySelectorAll('.detail-value');

  // Process elements in smaller chunks to prevent performance violations
  const processElements = (startIndex = 0) => {
    const chunkSize = 2; // Process 2 elements at a time to reduce load
    const endIndex = Math.min(startIndex + chunkSize, detailValues.length);

    for (let i = startIndex; i < endIndex; i++) {
      const value = detailValues[i];
      const text = value.textContent || '';
      const container = value.closest('.detail-item');

      // Skip if empty
      if (!text.trim()) continue;

      // Reset styles first
      value.style.cssText = '';

      // Get container dimensions efficiently
      const containerRect = container.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const containerHeight = containerRect.height;

      // Max height is 65% of container
      const maxHeight = containerHeight * 0.65;

      // Find longest word
      const words = text.split(/\s+/);
      const longestWord = words.reduce(
        (longest, word) => (word.length > longest.length ? word : longest),
        ''
      );

      // Create test elements more efficiently
      const testDiv = document.createElement('div');
      testDiv.style.cssText = `
        visibility: hidden;
        position: absolute;
        width: ${containerWidth}px;
        font-weight: 600;
        font-family: ${window.getComputedStyle(value).fontFamily};
        z-index: -1;
        white-space: normal;
        overflow-wrap: break-word;
        word-break: normal;
      `;
      document.body.appendChild(testDiv);

      const wordTestSpan = document.createElement('span');
      wordTestSpan.style.cssText = `
        visibility: hidden;
        position: absolute;
        white-space: nowrap;
        font-weight: 600;
        font-family: ${window.getComputedStyle(value).fontFamily};
        z-index: -1;
      `;
      wordTestSpan.textContent = longestWord;
      document.body.appendChild(wordTestSpan);

      // Find optimal font size with fewer iterations
      const isMobile = window.innerWidth <= 1050;
      let fontSize = isMobile ? 1.1 : 0.9; // Start with smaller size
      const minFontSize = isMobile ? 0.8 : 0.7;
      let foundSize = false;

      while (!foundSize && fontSize >= minFontSize) {
        wordTestSpan.style.fontSize = `${fontSize}rem`;
        testDiv.style.fontSize = `${fontSize}rem`;
        testDiv.style.lineHeight = '1.2';
        testDiv.textContent = text;

        if (
          wordTestSpan.offsetWidth <= containerWidth &&
          testDiv.offsetHeight <= maxHeight
        ) {
          foundSize = true;
        } else {
          fontSize -= 0.1; // Larger decrement for faster processing
        }
      }

      // Apply optimized font size
      value.style.setProperty('font-size', `${fontSize}rem`, 'important');
      value.style.setProperty('line-height', '1', 'important');
      value.style.setProperty('white-space', 'normal', 'important');
      value.style.setProperty('overflow-wrap', 'break-word', 'important');
      value.style.setProperty('word-break', 'normal', 'important');

      // Clean up
      document.body.removeChild(testDiv);
      document.body.removeChild(wordTestSpan);
    }

    // Process next chunk if needed with a small delay
    if (endIndex < detailValues.length) {
      setTimeout(() => processElements(endIndex), 10);
    }
  };

  // Start processing
  processElements();
}

/**
 * Get the currently active property
 * @returns {Object|null} Active property or null
 */
export function getActiveProperty() {
  return propertyManager.getActiveProperty();
}

/**
 * Formats a property description string into a properly formatted HTML bulleted list
 * @param {string} description - The raw description string with bullets and newlines
 * @returns {string} Formatted HTML list
 */
export function formatPropertyDescription(description) {
  if (!description) return '';

  // First, handle bullets that appear in the middle of lines by splitting on them
  // This regex looks for bullet characters followed by a space or word character
  const withSplitBullets = description.replace(
    /([•‣▪▫◦◘◙■□▲►▶★✓✦✧])(\s*[A-Za-z])/g,
    '\n$1$2'
  );

  // Split the description by newlines
  const items = withSplitBullets.split('\n').filter((item) => item.trim());

  // Create list items, removing the bullet character if it exists
  const listItems = items.map((item) => {
    // Enhanced regex to handle more bullet characters and missing spaces
    // Handles: bullet chars, numbered lists (1. 2. a. b.), lettered lists (a) b)), dashes, asterisks, plus signs
    const cleanItem = item
      .trim()
      .replace(
        /^(?:[•‣▪▫◦◘◙■□▲►▶★✓✦✧\-\*\+\·]|[\da-zA-Z]+[\.\)]|[\da-zA-Z]\))\s*/,
        ''
      );
    return `<li>${cleanItem}</li>`;
  });

  return `<ul class="property-description-list">${listItems.join('')}</ul>`;
}

/**
 * Gets the brochure URL for a property with dynamic path calculation
 * @param {Object} property - The property data
 * @returns {string} URL to the property's brochure PDF
 */
export function getPropertyBrochureUrl(property) {
  if (!property || !property.id) return null;

  // Calculate the relative path to the root directory
  const rootPath = getRootPath();
  const brochureUrl = `${rootPath}properties/${property.id}/${property.id}.pdf`;
  return brochureUrl;
}

// Detect base path for GitHub Pages or subdirectory deployments
const BASE_PATH = (() => {
  // If hosted on GitHub Pages, the repo name is the first folder after the domain
  const match = window.location.pathname.match(/^\/(.+?)\//);
  if (window.location.hostname.endsWith('github.io') && match) {
    return `/${match[1]}/`;
  }
  return '/';
})();

/**
 * Calculates the relative path to the root directory from current page
 * @returns {string} Relative path to root (e.g., '../../' or './')
 */
function getRootPath() {
  const currentPath = window.location.pathname;
  const pathParts = currentPath.split('/').filter((part) => part); // Remove empty parts

  // Remove the filename if it exists (ends with .html or similar)
  if (pathParts.length > 0 && pathParts[pathParts.length - 1].includes('.')) {
    pathParts.pop();
  }

  // Calculate how many levels deep we are
  const depth = pathParts.length;

  let rel = './';
  if (depth === 0) {
    rel = './'; // We're at root
  } else {
    rel = '../'.repeat(depth);
  }
  // Only prepend BASE_PATH if not '/'
  if (BASE_PATH !== '/') {
    return BASE_PATH + rel.replace('./', '');
  } else {
    return rel;
  }
}

/**
 * Dynamically fetches media (images and videos) from property directory with path awareness
 * @param {Object} property - The property data
 * @returns {Promise<Array<string>>} Array of media URLs
 */
export async function fetchPropertyImages(property) {
  // If static media exists, skip all dynamic loading and placeholders
  if (hasStaticImages()) {
    return [];
  }
  if (!property || !property.id) {
    return [getRootPath() + 'images/placeholder.jpg'];
  }

  // Set the correct media directory based on property ID and current page location
  const rootPath = getRootPath();
  const mediaDirectory = `${rootPath}properties/${property.id}`;

  try {
    // Use a Set to eliminate duplicate URLs
    const uniqueUrls = new Set();

    // Use XMLHttpRequest with error logging suppressed instead of fetch or Image
    const checkMediaSilently = (url) => {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.onreadystatechange = () => {
          if (xhr.readyState === 4) {
            if (xhr.status === 200) {
              resolve(url); // Media exists
            } else {
              resolve(false); // Media doesn't exist
            }
          }
        };

        xhr.onerror = () => {
          resolve(false);
        };

        // Use HEAD request to just check if file exists without downloading it
        xhr.open('HEAD', url, true);
        xhr.send();
      });
    };

    // Check for sequential numbered media files (1.webp, 2.webp, 1.mp4, etc.)
    const imageExtensions = ['webp', 'jpg', 'jpeg', 'png'];
    const videoExtensions = ['mp4', 'webm', 'ogg', 'mov'];
    const allExtensions = [...imageExtensions, ...videoExtensions];
    const mediaTasks = [];

    // Try numbered files (based on the directory structure)
    for (let i = 1; i <= 10; i++) {
      for (const ext of allExtensions) {
        mediaTasks.push(checkMediaSilently(`${mediaDirectory}/${i}.${ext}`));
      }
    }

    // Execute all media checks and suppress all console output
    const originalConsoleError = console.error;
    console.error = () => {}; // Suppress all console errors during this operation

    // Execute checks in limited batches to reduce network traffic
    const results = await Promise.all(mediaTasks);

    // Restore console
    console.error = originalConsoleError;

    // Filter out failures and deduplicate
    results.filter(Boolean).forEach((url) => uniqueUrls.add(url));

    // Convert Set to array
    const uniqueMediaArray = Array.from(uniqueUrls);

    if (uniqueMediaArray.length > 0) {
      return uniqueMediaArray.sort((a, b) => {
        // Sort media by their numeric filename
        const numA = parseInt(a.split('/').pop().split('.')[0]);
        const numB = parseInt(b.split('/').pop().split('.')[0]);
        return numA - numB;
      });
    }

    // No media found, use placeholder
    return [getRootPath() + 'images/placeholder.jpg'];
  } catch (error) {
    console.warn('Error fetching property media:', error);
    // Silent fail with placeholder
    return [getRootPath() + 'images/placeholder.jpg'];
  }
}

/**
 * Checks if static media (images or videos) already exist in the carousel container
 * @returns {boolean}
 */
export function hasStaticImages() {
  const carouselContainer = document.querySelector('.carousel-container');
  return !!(
    carouselContainer &&
    (/<img\s/i.test(carouselContainer.innerHTML) ||
      /<video\s/i.test(carouselContainer.innerHTML))
  );
}

/**
 * Fixes property paths for the current page context
 * @param {Object} property - The property data
 * @returns {Object} Property with corrected paths
 */
export function fixPropertyPaths(property) {
  if (!property) return property;

  const fixedProperty = { ...property };
  const rootPath = getRootPath();

  // Fix brochure path
  if (fixedProperty.brochure) {
    // If it's a relative path to the property folder, make it absolute from current location
    if (fixedProperty.brochure.startsWith('./')) {
      // Already relative to current directory, keep as is
    } else if (fixedProperty.brochure.includes('/properties/')) {
      // Extract just the filename and make it relative to property folder
      const filename = fixedProperty.brochure.split('/').pop();
      const propertyPath = `${rootPath}properties/${property.id}/${filename}`;
      fixedProperty.brochure = propertyPath;
    } else if (!fixedProperty.brochure.startsWith('http')) {
      // Make it relative to property directory
      fixedProperty.brochure = `${rootPath}properties/${property.id}/${fixedProperty.brochure}`;
    }
  }

  // Fix image paths if they exist
  if (fixedProperty.images && Array.isArray(fixedProperty.images)) {
    fixedProperty.images = fixedProperty.images.map((img) => {
      if (typeof img === 'string' && !img.startsWith('http')) {
        // If image path is relative or needs fixing
        if (img.startsWith('./')) {
          return img; // Already relative to current directory
        } else if (img.includes('/properties/')) {
          // Make relative to current page
          return img.replace('/properties/', `${rootPath}properties/`);
        } else {
          // Assume it's in the property directory
          return `${rootPath}properties/${property.id}/${img}`;
        }
      }
      return img;
    });
  }

  return fixedProperty;
}

/**
 * Simple debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Milliseconds to wait
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function () {
    const context = this,
      args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      // Execute function directly to prevent requestAnimationFrame violations
      func.apply(context, args);
    }, wait);
  };
}

/**
 * Replacement for existing hideModal references
 * @param {boolean} updateHistory - Whether to update history state
 */
export function hideModal(updateHistory = true) {
  if (typeof window.closePropertyModal === 'function') {
    window.closePropertyModal(updateHistory);
  }
}

/**
 * Clears the carousel images when modal is closed
 * This ensures fresh image loading for each property
 */
export function clearCarouselImages() {
  const carouselContainer = document.querySelector('.carousel-container');
  if (carouselContainer) {
    carouselContainer.innerHTML = '';
  }
}

/**
 * Sets up a ResizeObserver to handle responsive adjustments
 * This function is imported by the main property modal system
 */
export function setupResizeObserver() {
  // Check if ResizeObserver is supported
  if (typeof ResizeObserver === 'undefined') {
    console.warn(
      'ResizeObserver not supported, falling back to window resize events'
    );
    window.addEventListener('resize', handleResponsiveTitlePosition);
    return;
  }

  const propertyModal = document.querySelector('.property-modal');
  if (!propertyModal) return;

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      // Debounce the resize handling
      clearTimeout(window.resizeDebounceTimer);
      window.resizeDebounceTimer = setTimeout(() => {
        // Use a single requestAnimationFrame to prevent violations
        requestAnimationFrame(() => {
          // Execute operations sequentially to prevent blocking
          handleResponsiveTitlePosition();
          adjustDetailValueFontSizes();
        });
      }, 100);
    }
  });

  resizeObserver.observe(propertyModal);

  // Also observe the modal content for internal layout changes
  const modalContent = document.querySelector('.property-modal-content');
  if (modalContent) {
    resizeObserver.observe(modalContent);
  }

  // Store the observer to clean up later if needed
  if (!window.propertyModalObservers) {
    window.propertyModalObservers = [];
  }
  window.propertyModalObservers.push(resizeObserver);
}

/**
 * Cleans up ResizeObserver instances
 */
export function cleanupResizeObserver() {
  if (window.propertyModalObservers) {
    window.propertyModalObservers.forEach((observer) => {
      observer.disconnect();
    });
    window.propertyModalObservers = [];
  }

  if (window.resizeDebounceTimer) {
    clearTimeout(window.resizeDebounceTimer);
  }
}

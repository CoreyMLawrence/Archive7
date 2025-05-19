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

  if (isMobile) {
    // For mobile: Move title to header
    if (
      !document.querySelector('.property-modal-header .property-modal-title')
    ) {
      modalHeader.insertBefore(modalTitle, modalMeta.nextSibling);
    }
  } else {
    // For desktop: Ensure title is in original position
    if (modalDetails && !modalDetails.querySelector('.property-modal-title')) {
      modalDetails.insertBefore(modalTitle, modalDetails.firstChild);
    }
  }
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

  detailValues.forEach((value) => {
    const text = value.textContent || '';
    const container = value.closest('.detail-item');

    // Skip if empty
    if (!text.trim()) return;

    // Reset styles first
    value.style.cssText = '';

    // Get container dimensions
    const containerStyle = window.getComputedStyle(container);
    const containerWidth =
      container.clientWidth -
      parseFloat(containerStyle.paddingLeft) -
      parseFloat(containerStyle.paddingRight);

    const containerHeight =
      container.clientHeight -
      parseFloat(containerStyle.paddingTop) -
      parseFloat(containerStyle.paddingBottom);

    // Max height is 65% of container
    const maxHeight = containerHeight * 0.65;

    // Find longest word
    const words = text.split(/\s+/);
    const longestWord = words.reduce(
      (longest, word) => (word.length > longest.length ? word : longest),
      ''
    );

    // Create test elements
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

    // Find optimal font size
    let fontSize = 1.1;
    let foundSize = false;

    while (!foundSize && fontSize >= 0.7) {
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
        fontSize -= 0.05;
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
  });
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

  // Split the description by newlines
  const items = description.split('\n').filter((item) => item.trim());

  // Create list items, removing the bullet character if it exists
  const listItems = items.map((item) => {
    // Remove common bullet characters (•, -, *, etc.)
    const cleanItem = item.trim().replace(/^[•\-\*\■\▪\◦\►\·]?\s*/, '');
    return `<li>${cleanItem}</li>`;
  });

  return `<ul class="property-description-list">${listItems.join('')}</ul>`;
}

/**
 * Gets the brochure URL for a property
 * @param {Object} property - The property data
 * @returns {string} URL to the property's brochure PDF
 */
export function getPropertyBrochureUrl(property) {
  if (!property || !property.id) return null;

  const brochureUrl = `./properties/${property.id}/${property.id}.pdf`;
  return brochureUrl;
}

/**
 * Sets up a resize observer for responsive adjustments
 * @param {Function} callback - Function to call on resize
 */
export function setupResizeObserver(callback = adjustDetailValueFontSizes) {
  // Clean up existing observer
  if (window._modalResizeObserver) {
    window._modalResizeObserver.disconnect();
  }

  // Create observer for the modal
  const modalContent = document.querySelector('.property-modal');
  if (!modalContent) return;

  // Use ResizeObserver if available
  if (typeof ResizeObserver !== 'undefined') {
    window._modalResizeObserver = new ResizeObserver(
      debounce(() => {
        callback();
      }, 100)
    );

    // Observe the modal for size changes
    window._modalResizeObserver.observe(modalContent);
  } else {
    // Fallback for browsers without ResizeObserver
    window._modalIsOpen = true;
    setTimeout(callback, 50);
  }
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
    timeout = setTimeout(() => func.apply(context, args), wait);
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
 * Dynamically fetches images from property directory
 * @param {Object} property - The property data
 * @returns {Promise<Array<string>>} Array of image URLs
 */
export async function fetchPropertyImages(property) {
  if (!property || !property.id) {
    return ['/images/placeholder.jpg'];
  }

  // Set the correct image directory based on property ID
  const imageDirectory = `./properties/${property.id}`;

  try {
    // Use a Set to eliminate duplicate URLs
    const uniqueUrls = new Set();

    // Use XMLHttpRequest with error logging suppressed instead of fetch or Image
    const checkImageSilently = (url) => {
      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.onreadystatechange = () => {
          if (xhr.readyState === 4) {
            if (xhr.status === 200) {
              resolve(url); // Image exists
            } else {
              resolve(false); // Image doesn't exist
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

    // Check for sequential numbered images (1.webp, 2.webp, etc.)
    const extensions = ['webp'];
    const imageTasks = [];

    // Try numbered files (based on the directory structure)
    for (let i = 1; i <= 5; i++) {
      for (const ext of extensions) {
        imageTasks.push(checkImageSilently(`${imageDirectory}/${i}.${ext}`));
      }
    }

    // Execute all image checks and suppress all console output
    const originalConsoleError = console.error;
    console.error = () => {}; // Suppress all console errors during this operation

    // Execute checks in limited batches to reduce network traffic
    const results = await Promise.all(imageTasks);

    // Restore console
    console.error = originalConsoleError;

    // Filter out failures and deduplicate
    results.filter(Boolean).forEach((url) => uniqueUrls.add(url));

    // Convert Set to array
    const uniqueImageArray = Array.from(uniqueUrls);

    if (uniqueImageArray.length > 0) {
      return uniqueImageArray.sort((a, b) => {
        // Sort images by their numeric filename
        const numA = parseInt(a.split('/').pop().split('.')[0]);
        const numB = parseInt(b.split('/').pop().split('.')[0]);
        return numA - numB;
      });
    }

    // No images found, use placeholder
    return ['/images/placeholder.jpg'];
  } catch (error) {
    console.warn('Error fetching property images:', error);
    // Silent fail with placeholder
    return ['/images/placeholder.jpg'];
  }
}

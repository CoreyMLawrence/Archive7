/**
 * Smart Back Button for Property Pages
 *
 * This script implements a smart back button that:
 * 1. Uses browser history.back() if the user came from the properties page
 * 2. Routes to the properties listing at "../" if they came from elsewhere
 */

document.addEventListener('DOMContentLoaded', function () {
  const backButton = document.getElementById('backToProperties');

  if (backButton) {
    // Check if contact modal should be opened (user came from property map with contact=true)
    const urlParams = new URLSearchParams(window.location.search);
    const shouldOpenContactModal = urlParams.get('contact') === 'true';
    
    // Update button text if user came from property map
    if (shouldOpenContactModal) {
      const buttonSpan = backButton.querySelector('span');
      if (buttonSpan) {
        buttonSpan.textContent = 'Property Map';
      }
    }

    backButton.addEventListener('click', function (event) {
      event.preventDefault();

      // Check if the user came from the properties page
      const referrer = document.referrer;
      const propertiesPageUrl = new URL('../', window.location.href).href;

      if (
        referrer &&
        (referrer === propertiesPageUrl ||
          referrer.includes('/#properties') ||
          referrer.includes('/index.html'))
      ) {
        // User came from the properties page, use browser back function
        // which will benefit from browser cache
        
        // If user came with contact modal parameter, they came from the property map
        // Utilize the existing cache to return to the correct map position
        if (shouldOpenContactModal) {
          // Check for existing cache that should restore map state
          const cached = sessionStorage.getItem('propertyModalCache');
          if (cached) {
            try {
              const cache = JSON.parse(cached);
              const isRecent = Date.now() - cache.timestamp < 300000; // 5 minutes
              
              if (isRecent && cache.referrerUrl) {
                // Navigate back to the cached URL which should restore map state
                window.location.href = cache.referrerUrl;
                return;
              }
            } catch (error) {
              console.warn('Error reading property modal cache:', error);
            }
          }
        }
        
        window.history.back();
      } else {
        // User came from elsewhere
        // If they have contact modal parameter, try to use cache first
        if (shouldOpenContactModal) {
          const cached = sessionStorage.getItem('propertyModalCache');
          if (cached) {
            try {
              const cache = JSON.parse(cached);
              const isRecent = Date.now() - cache.timestamp < 300000; // 5 minutes
              
              if (isRecent && cache.referrerUrl) {
                // Navigate back to the cached URL
                window.location.href = cache.referrerUrl;
                return;
              }
            } catch (error) {
              console.warn('Error reading property modal cache:', error);
            }
          }
        }
        
        // First, push the current page to history so browser back will return here
        const currentPageUrl = window.location.href;
        const currentPageTitle = document.title;

        // Push the current state to history before navigating away
        history.pushState(
          { page: 'property-detail' },
          currentPageTitle,
          currentPageUrl
        );

        // Then redirect to properties listing
        window.location.href = '../';
      }
    });
  }
});

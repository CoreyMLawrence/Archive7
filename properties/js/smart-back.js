/**
 * Smart Back Button for Property Pages
 *
 * This script implements a smart back button that:
 * 1. Uses cached state to restore the property modal if user came from there
 * 2. Uses browser history.back() if the user came from the properties page
 * 3. Routes to the properties listing at "../" if they came from elsewhere
 */

document.addEventListener('DOMContentLoaded', function () {
  const backButton = document.getElementById('backToProperties');

  if (backButton) {
    backButton.addEventListener('click', function (event) {
      event.preventDefault();

      // Check for cached property modal state first
      const cached = sessionStorage.getItem('propertyModalCache');
      if (cached) {
        try {
          const cache = JSON.parse(cached);
          const isRecent = Date.now() - cache.timestamp < 300000; // 5 minutes

          if (
            isRecent &&
            cache.propertyId &&
            cache.modalWasOpen &&
            cache.referrerUrl
          ) {
            console.log('Smart back: returning to property modal view');
            // Add a flag to indicate this was triggered by smart-back
            sessionStorage.setItem('smartBackTriggered', 'true');
            // Navigate back to the referrer URL
            window.location.href = cache.referrerUrl;
            return;
          }
        } catch (error) {
          console.warn('Error handling cached state:', error);
          sessionStorage.removeItem('propertyModalCache');
        }
      }

      // Fallback to original logic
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
        window.history.back();
      } else {
        // User came from elsewhere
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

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

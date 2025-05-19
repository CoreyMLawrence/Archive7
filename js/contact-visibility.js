/**
 * Contact Visibility Module
 * Handles button visibility and ensures elements remain visible despite animations
 */

/**
 * Ensure all form submit buttons remain visible across all audience types
 */
export function ensureButtonsVisible(elements) {
  // Immediate check
  makeButtonsVisible();

  // Also check after a short delay (after any animations complete)
  setTimeout(makeButtonsVisible, 100);
  setTimeout(makeButtonsVisible, 500);
  setTimeout(makeButtonsVisible, 1000);

  // Add a mutation observer to watch for changes to the DOM
  const observer = new MutationObserver(function (mutations) {
    makeButtonsVisible();
  });

  // Start observing the form panel
  const formPanel = document.querySelector('.form-panel');
  if (formPanel) {
    observer.observe(formPanel, {
      childList: true,
      subtree: true,
      attributes: true,
    });
  }

  // Helper function to make all buttons visible
  function makeButtonsVisible() {
    document.querySelectorAll('.form-submit').forEach((btn) => {
      btn.style.visibility = 'visible';
      btn.style.opacity = '1';
      btn.style.display = 'inline-flex';
    });

    // Specifically target the audience-specific buttons
    const realEstateBtn = document.querySelector('.investors-submit');
    if (realEstateBtn) {
      realEstateBtn.style.visibility = 'visible';
      realEstateBtn.style.opacity = '1';
      realEstateBtn.style.display = 'inline-flex';

      // Make sure its parent is also visible
      const wrapper = realEstateBtn.closest('.form-submit-wrapper');
      if (wrapper) {
        wrapper.style.visibility = 'visible';
        wrapper.style.opacity = '1';
        wrapper.style.display = 'block';
      }
    }

    const investorsBtn = document.querySelector('.providers-submit');
    if (investorsBtn) {
      investorsBtn.style.visibility = 'visible';
      investorsBtn.style.opacity = '1';
      investorsBtn.style.display = 'inline-flex';

      // Make sure its parent is also visible
      const wrapper = investorsBtn.closest('.form-submit-wrapper');
      if (wrapper) {
        wrapper.style.visibility = 'visible';
        wrapper.style.opacity = '1';
        wrapper.style.display = 'block';
      }
    }
  }
}

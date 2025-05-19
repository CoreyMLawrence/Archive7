/**
 * Contact Tabs Module
 * Handles audience tab switching functionality and indicator animations
 */

import { ensureButtonsVisible } from './contact-visibility.js';

/**
 * Set up audience tab switching functionality with color themes
 */
export function setupAudienceTabs(elements) {
  const { audienceTabs, audienceIndicator, audienceContents } = elements;

  if (!audienceIndicator || audienceTabs.length === 0) return;

  // Set initial position for indicator based on first active tab
  const initialActiveTab =
    document.querySelector('.audience-tab.active') || audienceTabs[0];

  // Make sure realestate tab is active by default (formerly providers)
  const realEstateTab = document.querySelector('[data-audience="realestate"]');
  if (realEstateTab) {
    audienceTabs.forEach((t) => t.classList.remove('active'));
    realEstateTab.classList.add('active');
  } else {
    audienceTabs[0].classList.add('active');
  }

  // Make sure realestate content is active
  const realEstateContent = document.querySelector(
    '.audience-specific[data-audience="realestate"]'
  );
  if (realEstateContent) {
    audienceContents.forEach((c) => c.classList.remove('active'));
    realEstateContent.classList.add('active');
  } else {
    audienceContents[0].classList.add('active');
  }

  // Set initial audience data attribute
  audienceIndicator.setAttribute('data-audience', 'realestate');

  // Make updateIndicator available globally
  window.updateIndicator = updateIndicator;

  // Initialize indicator position
  updateIndicator(realEstateTab || initialActiveTab);

  // Add click event listeners to tabs
  audienceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      // Get audience type
      const audienceType = tab.getAttribute('data-audience');

      // Update active states
      audienceTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      // Update indicator position and color with animation
      updateIndicator(tab, audienceType);

      // Update audience data attribute
      audienceIndicator.setAttribute('data-audience', audienceType);

      // Update visible content with iOS-inspired transition
      audienceContents.forEach((content) => {
        // First fade out all content
        if (content.classList.contains('active')) {
          gsap.to(content, {
            opacity: 0,
            y: -10,
            duration: 0.3,
            ease: 'power2.out',
            onComplete: () => {
              // After fade out
              audienceContents.forEach((c) => c.classList.remove('active'));
              content.style.display = 'none';

              // Show and animate the selected content
              audienceContents[index].classList.add('active');
              audienceContents[index].style.display = 'block';

              // Apply correct button styling based on audience type
              const targetButton =
                audienceContents[index].querySelector('.form-submit');
              if (targetButton) {
                // Remove all audience-specific classes first
                targetButton.classList.remove(
                  'providers-submit',
                  'investors-submit',
                  'tenant-reps-submit'
                );

                // Add the appropriate class based on audience type
                if (audienceType === 'realestate') {
                  targetButton.classList.add('investors-submit'); // Blue treatment
                } else if (audienceType === 'investors') {
                  targetButton.classList.add('providers-submit'); // Green treatment
                }
              }

              gsap.fromTo(
                audienceContents[index],
                { opacity: 0, y: 20 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.5,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                  onComplete: function () {
                    // Make sure buttons are visible after tab change
                    ensureButtonsVisible(elements);
                  },
                }
              );
            },
          });
        }
      });
    });
  });
}

/**
 * Update the position and styling of the audience tab indicator
 * Exported to window for global access
 */
export function updateIndicator(activeTab, audienceType) {
  const audienceIndicator = document.querySelector('.audience-indicator');
  if (!audienceIndicator || !activeTab) return;

  // Get the exact dimensions and position
  const tabRect = activeTab.getBoundingClientRect();
  const tabsWrapperRect = document
    .querySelector('.audience-tabs-wrapper')
    .getBoundingClientRect();

  // Calculate the exact offset position (accounting for the 3px adjustment in CSS)
  const xPos = activeTab.offsetLeft - 3;

  // Update indicator position with faster animation and snappier easing
  gsap.to(audienceIndicator, {
    width: activeTab.offsetWidth,
    x: xPos,
    duration: 0.3, // Reduced from 0.5 to 0.3 for faster animation
    ease: 'expo.out', // Simplified easing with faster feel
  });
}

/**
 * Core helper functions for accordion and tab components
 */

// Store content heights globally for accordion elements
const contentHeights = new Map();

/**
 * Opens an accordion item with smooth animations
 * @param {HTMLElement} item - The accordion item to open
 */
function openAccordionItem(item) {
  const content = item.querySelector('.accordion-content');
  const textElement = content.querySelector('.accordion-text');
  const chevron = item.querySelector('.accordion-icon');

  // Add active class
  item.classList.add('active');

  // Create smooth animation sequence
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out', force3D: true }, // Added force3D for performance
    onComplete: () => {
      // Ensure all parts of the "open" state are set
      gsap.set(content, { height: contentHeights.get(content), opacity: 1 });
      if (textElement) {
        gsap.set(textElement, { opacity: 1, y: 0, visibility: 'visible', display: 'block' });
      }
      gsap.set(chevron, { rotation: 180 });
    },
    onInterrupt: () => {
      // If interrupted, force to fully open state
      gsap.set(content, { height: contentHeights.get(content), opacity: 1 });
      if (textElement) {
        gsap.set(textElement, { opacity: 1, y: 0, visibility: 'visible', display: 'block' });
      }
      gsap.set(chevron, { rotation: 180 });
      // Ensure active class is present if somehow missed or animation interrupted before class add logic fully effective
      if (!item.classList.contains('active')) {
          item.classList.add('active');
      }
    }
  });

  // Animate content expansion
  tl.to(content, {
    height: contentHeights.get(content),
    duration: 0.6,
    ease: 'power2.inOut',
  })
    .to(
      content,
      {
        opacity: 1,
        duration: 0.4,
      },
      '-=0.4'
    )
    .to(
      textElement,
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
      },
      '-=0.3'
    )
    .to(
      chevron,
      {
        rotation: 180,
        duration: 0.6,
        ease: 'back.out(1.7)',
      },
      '-=0.5'
    );
}

/**
 * Closes an accordion item with smooth animations
 * @param {HTMLElement} item - The accordion item to close
 */
function closeAccordionItem(item) {
  const content = item.querySelector('.accordion-content');
  const textElement = content.querySelector('.accordion-text');
  const chevron = item.querySelector('.accordion-icon'); // Get chevron for animation

  // Create smooth sequence
  const tl = gsap.timeline({
    defaults: { force3D: true }, // Added force3D for performance
    onComplete: () => {
      item.classList.remove('active');
      // Ensure final closed state for all animated properties
      if (textElement) gsap.set(textElement, { opacity: 0, y: -10 }); // y matches animation target
      gsap.set(content, { opacity: 0, height: 0 });
      if (chevron) gsap.set(chevron, { rotation: 0 });
    },
    onInterrupt: () => {
      // If interrupted, force to fully closed state
      item.classList.remove('active');
      if (textElement) gsap.set(textElement, { opacity: 0, y: -10 });
      gsap.set(content, { opacity: 0, height: 0 });
      if (chevron) gsap.set(chevron, { rotation: 0 });
    }
  });

  // Fade out text first, then collapse the container
  tl.to(textElement, {
    opacity: 0,
    y: -10,
    duration: 0.3,
    ease: 'power2.in',
  })
    .to(
      content,
      {
        opacity: 0,
        duration: 0.3,
      },
      '-=0.1'
    )
    .to(
      content,
      {
        height: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      },
      '-=0.2'
    );

  // Animate chevron back to 0
  if (chevron) {
    tl.to(
      chevron,
      {
        rotation: 0,
        duration: 0.6,
        ease: 'back.in(1.7)', // Symmetrical to open animation's 'back.out'
      },
      0 // Start at the beginning of the timeline, adjust if needed
    );
  }
}

/**
 * Updates metric text values based on screen width
 * Specifically changes 208,000+ to 208k+ on small screens
 */
function updateMetricValueFormatting() {
  const isSmallScreen = window.innerWidth < 470;
  // Select all metric elements, including those in mobile clones
  const metricElements = document.querySelectorAll('.metric-value');

  metricElements.forEach((element) => {
    // Use a more flexible check that trims whitespace and handles different formats
    const currentText = element.textContent.trim();
    if (currentText === '208,000+' || currentText === '208k+') {
      if (isSmallScreen) {
        element.textContent = '208k+';
      } else {
        element.textContent = '208,000+';
      }
    }
  });
}

/**
 * Animates metric elements with a sequenced reveal
 * @param {HTMLElement} metricGroup - The group of metrics to animate
 */
function animateMetrics(metricGroup) {
  // Update metric value formatting before animating
  updateMetricValueFormatting();

  // Ensure the group itself is visible
  gsap.set(metricGroup, { opacity: 1 });

  const metricValues = metricGroup.querySelectorAll('.metric-value');
  const metricLabels = metricGroup.querySelectorAll('.metric-label');
  const metricTagline = metricGroup.querySelector('.metric-tagline');

  // Reset metrics
  gsap.set(metricValues, {
    opacity: 0,
    y: 30,
    scale: 0.9,
  });

  gsap.set(metricLabels, {
    opacity: 0,
    y: 20,
  });

  // Reduce the initial y-offset for the tagline to minimize bounce effect
  gsap.set(metricTagline, {
    opacity: 0,
    y: 25, // Reduced from 40 to create a more subtle animation
  });

  // Create smoother animation sequence with force3D to improve performance
  // and immediateRender to prevent animation interruption during scroll
  const tl = gsap.timeline({
    defaults: {
      ease: 'power3.out',
      force3D: true, // Already present, good
      immediateRender: true, // Already present, good
    },
    onComplete: () => {
      // Ensure final states for visibility and position
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
    },
    onInterrupt: () => {
      // If interrupted, force to final visible state
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
    }
  });

  tl.to(metricValues, {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.8,
    stagger: 0.15,
    ease: 'back.out(1.2)',
  })
    .to(
      metricLabels,
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
      },
      '-=0.6'
    )
    .to(
      metricTagline,
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
      },
      '-=0.5'
    );

  // Add timeline to a controller object to maintain reference
  if (!window.metricAnimations) window.metricAnimations = {};
  window.metricAnimations[metricGroup.id || Date.now()] = tl;
}

/**
 * Recalculates heights for all accordion content elements
 * Important for responsive behavior and accurate animations
 */
function recalculateAllContentHeights() {
  const allAccordionItems = document.querySelectorAll('.accordion-item');

  allAccordionItems.forEach((item) => {
    const content = item.querySelector('.accordion-content');
    const inner = content.querySelector('.accordion-content-inner');

    // Temporarily make the content visible for accurate measurement
    const originalVisibility = content.style.visibility;
    const originalHeight = content.style.height;
    const originalOpacity = content.style.opacity;
    const originalPosition = content.style.position;

    content.style.visibility = 'hidden';
    content.style.height = 'auto';
    content.style.opacity = '0';
    content.style.position = 'absolute';

    // Measure the content
    const contentHeight = inner.offsetHeight;

    // Add 1.25em of bottom spacing to the height calculation
    // Convert em to px using an estimated font size (typically 16px)
    const extraSpacing = 4.25 * 16; // 1.25em converted to pixels

    // Store the adjusted height with extra bottom spacing
    contentHeights.set(content, contentHeight + extraSpacing);

    // Restore original styles
    content.style.visibility = originalVisibility;
    content.style.height = originalHeight;
    content.style.opacity = originalOpacity;
    content.style.position = originalPosition;
  });
}

/**
 * Handles responsive layout for accordions
 * Moves metrics inside accordion items on mobile view
 */
function handleResponsiveAccordion() {
  const isMobile = window.innerWidth < 1050;
  const accordionBoxes = document.querySelectorAll('.accordion-box');

  accordionBoxes.forEach((box) => {
    const accordionItems = box.querySelectorAll('.accordion-item');
    const metricGroups = box.querySelectorAll('.metric-group');
    const metricsContainer = box.querySelector('.metrics-container');

    if (isMobile) {
      // Move each metric group inside its corresponding accordion content
      accordionItems.forEach((item, index) => {
        if (metricGroups[index]) {
          // Create or get the mobile metrics container in the accordion content
          let mobileMetricsContainer = item.querySelector(
            '.mobile-metrics-container'
          );
          if (!mobileMetricsContainer) {
            mobileMetricsContainer = document.createElement('div');
            mobileMetricsContainer.className = 'mobile-metrics-container';
            const contentInner = item.querySelector('.accordion-content-inner');
            contentInner.appendChild(mobileMetricsContainer);
          }

          // Clone the metric group to move inside the accordion
          const metricGroupClone = metricGroups[index].cloneNode(true);
          metricGroupClone.classList.add('mobile-metric-group');
          metricGroupClone.style.position = 'relative';
          metricGroupClone.style.opacity = '1';
          metricGroupClone.style.visibility = 'visible';

          // Clear any existing content and append the clone
          mobileMetricsContainer.innerHTML = '';
          mobileMetricsContainer.appendChild(metricGroupClone);

          // Force the correct format for cloned mobile metrics
          const mobileMetricValues =
            metricGroupClone.querySelectorAll('.metric-value');
          mobileMetricValues.forEach((element) => {
            if (
              element.textContent === '208,000+' ||
              element.textContent === '208k+'
            ) {
              element.textContent = '208k+';
            }
          });
        }
      });

      // Hide the original metrics container on mobile
      if (metricsContainer) {
        metricsContainer.style.display = 'none';
      }
    } else {
      // Restore desktop layout
      // Hide mobile metrics containers
      const mobileContainers = box.querySelectorAll(
        '.mobile-metrics-container'
      );
      mobileContainers.forEach((container) => {
        if (container) {
          container.innerHTML = '';
        }
      });

      // Show the original metrics container
      if (metricsContainer) {
        metricsContainer.style.display = 'flex';
      }
    }
  });

  // Recalculate heights after DOM changes
  recalculateAllContentHeights();

  // Update metric formatting after responsive changes
  updateMetricValueFormatting();
}

// Add event listener for window resize to update metric formatting
window.addEventListener('resize', updateMetricValueFormatting);

// Run once on load to set initial state
window.addEventListener('DOMContentLoaded', updateMetricValueFormatting);

// Export all helper functions and the contentHeights map
export {
  contentHeights,
  openAccordionItem,
  closeAccordionItem,
  animateMetrics,
  recalculateAllContentHeights,
  handleResponsiveAccordion,
  updateMetricValueFormatting,
};

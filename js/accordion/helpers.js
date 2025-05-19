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
    defaults: { ease: 'power3.out' },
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

  // Force text visibility with explicit style and classes
  if (textElement) {
    textElement.style.opacity = '1';
    textElement.style.transform = 'translateY(0)';
    textElement.style.visibility = 'visible';
    textElement.style.display = 'block';
  }
}

/**
 * Closes an accordion item with smooth animations
 * @param {HTMLElement} item - The accordion item to close
 */
function closeAccordionItem(item) {
  const content = item.querySelector('.accordion-content');
  const textElement = content.querySelector('.accordion-text');

  // Create smooth sequence
  const tl = gsap.timeline({
    onComplete: () => {
      item.classList.remove('active');
    },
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

  // Reset metrics
  gsap.set(metricGroup.querySelectorAll('.metric-value'), {
    opacity: 0,
    y: 30,
    scale: 0.9,
  });

  gsap.set(metricGroup.querySelectorAll('.metric-label'), {
    opacity: 0,
    y: 20,
  });

  // Reduce the initial y-offset for the tagline to minimize bounce effect
  gsap.set(metricGroup.querySelector('.metric-tagline'), {
    opacity: 0,
    y: 25, // Reduced from 40 to create a more subtle animation
  });

  // Create smoother animation sequence with force3D to improve performance
  // and immediateRender to prevent animation interruption during scroll
  const tl = gsap.timeline({
    defaults: {
      ease: 'power3.out',
      force3D: true,
      immediateRender: true,
    },
  });

  tl.to(metricGroup.querySelectorAll('.metric-value'), {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.8,
    stagger: 0.15,
    ease: 'back.out(1.2)',
  })
    .to(
      metricGroup.querySelectorAll('.metric-label'),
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
      metricGroup.querySelector('.metric-tagline'),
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

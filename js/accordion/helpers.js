/**
 * Core helper functions for accordion and tab components
 */

// Store content heights globally for accordion elements
const contentHeights = new Map();

// Global animation management
const animationManager = {
  metricsAnimations: new Map(),
  accordionAnimations: new Map(),

  killAnimation(key) {
    const animation =
      this.metricsAnimations.get(key) || this.accordionAnimations.get(key);
    if (animation) {
      animation.kill();
      this.metricsAnimations.delete(key);
      this.accordionAnimations.delete(key);
    }
  },

  killAllAnimations() {
    [
      ...this.metricsAnimations.values(),
      ...this.accordionAnimations.values(),
    ].forEach((anim) => anim.kill());
    this.metricsAnimations.clear();
    this.accordionAnimations.clear();
  },
};

/**
 * Opens an accordion item with smooth animations
 * @param {HTMLElement} item - The accordion item to open
 */
function openAccordionItem(item) {
  const content = item.querySelector('.accordion-content');
  const textElement = content.querySelector('.accordion-text');
  const chevron = item.querySelector('.accordion-icon');
  const itemId = item.dataset.accordionId || `accordion-${Date.now()}`;

  // Kill any existing animation for this item
  animationManager.killAnimation(itemId);

  // Add active class immediately
  item.classList.add('active');

  // Force height calculation
  if (!contentHeights.has(content)) {
    recalculateContentHeight(content);
  }

  const targetHeight = contentHeights.get(content);
  const animationDuration = 0.4; // Match tab switching duration

  // Create mathematically precise animation
  const tl = gsap.timeline({
    id: itemId,
    defaults: { ease: 'power2.inOut' },
    onComplete: () => {
      // Set final state
      content.style.height = targetHeight + 'px';
      content.style.opacity = '1';
      if (textElement) {
        gsap.set(textElement, { opacity: 1, y: 0 });
      }
      gsap.set(chevron, { rotation: 180 });
      animationManager.accordionAnimations.delete(itemId);
    },
    onInterrupt: () => {
      // Force to final state if interrupted
      content.style.height = targetHeight + 'px';
      content.style.opacity = '1';
      if (textElement) {
        gsap.set(textElement, { opacity: 1, y: 0 });
      }
      gsap.set(chevron, { rotation: 180 });
      animationManager.accordionAnimations.delete(itemId);
    },
  });

  // Store animation for cleanup
  animationManager.accordionAnimations.set(itemId, tl);

  // Mathematical progression from 0 to target height
  tl.to(
    {},
    {
      duration: animationDuration,
      ease: 'power2.inOut',
      onUpdate: function () {
        const progress = this.progress(); // 0 to 1

        // Height increases mathematically from 0 to targetHeight
        const currentHeight = targetHeight * progress;
        content.style.height = currentHeight + 'px';
        content.style.opacity = progress;
      },
    }
  )
    .to(
      chevron,
      {
        rotation: 180,
        duration: animationDuration,
        ease: 'power2.inOut',
      },
      0
    ) // Start at same time
    .fromTo(
      textElement,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: animationDuration * 0.4,
        ease: 'power2.out',
      },
      animationDuration * 0.6 // Start when accordion is 60% open
    );
}

/**
 * Closes an accordion item with smooth animations
 * @param {HTMLElement} item - The accordion item to close
 */
function closeAccordionItem(item) {
  const content = item.querySelector('.accordion-content');
  const textElement = content.querySelector('.accordion-text');
  const chevron = item.querySelector('.accordion-icon');
  const itemId = item.dataset.accordionId || `accordion-${Date.now()}`;

  // Kill any existing animation for this item
  animationManager.killAnimation(itemId);

  // Get current height for mathematical calculation
  const currentHeight = content.offsetHeight;
  const animationDuration = 0.4; // Match opening duration

  // Create mathematically precise closing animation
  const tl = gsap.timeline({
    id: itemId,
    onComplete: () => {
      item.classList.remove('active');
      content.style.height = '0px';
      content.style.opacity = '0';
      if (textElement) gsap.set(textElement, { opacity: 0, y: -10 });
      gsap.set(chevron, { rotation: 0 });
      animationManager.accordionAnimations.delete(itemId);
    },
    onInterrupt: () => {
      // Force to final closed state
      item.classList.remove('active');
      content.style.height = '0px';
      content.style.opacity = '0';
      if (textElement) gsap.set(textElement, { opacity: 0, y: -10 });
      gsap.set(chevron, { rotation: 0 });
      animationManager.accordionAnimations.delete(itemId);
    },
  });

  // Store animation for cleanup
  animationManager.accordionAnimations.set(itemId, tl);

  // Mathematical progression from current height to 0
  tl.to(
    {},
    {
      duration: animationDuration,
      ease: 'power2.inOut',
      onUpdate: function () {
        const progress = this.progress(); // 0 to 1

        // Height decreases mathematically from currentHeight to 0
        const remainingHeight = currentHeight * (1 - progress);
        content.style.height = remainingHeight + 'px';
        content.style.opacity = 1 - progress;
      },
      onComplete: () => {
        item.classList.remove('active');
      },
    }
  )
    .to(
      chevron,
      {
        rotation: 0,
        duration: animationDuration,
        ease: 'power2.inOut',
      },
      0
    ) // Start at same time
    .to(
      textElement,
      {
        opacity: 0,
        y: -10,
        duration: animationDuration * 0.3, // Quick fade at start
        ease: 'power2.in',
      },
      0
    ); // Start immediately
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
  if (!metricGroup) return;

  const groupId = metricGroup.dataset.metricsId || `metrics-${Date.now()}`;

  // Kill any existing animation for this group
  animationManager.killAnimation(groupId);

  // Update metric value formatting before animating
  updateMetricValueFormatting();

  // Ensure the group itself is visible
  gsap.set(metricGroup, { opacity: 1 });

  const metricValues = metricGroup.querySelectorAll('.metric-value');
  const metricLabels = metricGroup.querySelectorAll('.metric-label');
  const metricTagline = metricGroup.querySelector('.metric-tagline');

  // On mobile, skip animation and set final state immediately
  if (window.innerWidth < 1050) {
    gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
    gsap.set(metricLabels, { opacity: 1, y: 0 });
    gsap.set(metricTagline, { opacity: 1, y: 0 });
    return;
  }

  // Reset metrics to initial state
  gsap.set(metricValues, { opacity: 0, y: 30, scale: 0.9 });
  gsap.set(metricLabels, { opacity: 0, y: 20 });
  gsap.set(metricTagline, { opacity: 0, y: 25 });

  // Create uninterruptible timeline for metrics
  const tl = gsap.timeline({
    id: groupId,
    defaults: {
      ease: 'power2.out',
      force3D: true,
    },
    onComplete: () => {
      // Ensure final visible state
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
      animationManager.metricsAnimations.delete(groupId);
    },
    onInterrupt: () => {
      // If interrupted by scroll, force to final visible state
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
      animationManager.metricsAnimations.delete(groupId);
    },
  });

  // Store animation for cleanup
  animationManager.metricsAnimations.set(groupId, tl);

  // Animate with improved performance
  tl.to(metricValues, {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.7,
    stagger: 0.12,
    ease: 'back.out(1.2)',
  })
    .to(
      metricLabels,
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
      },
      '-=0.5'
    )
    .to(
      metricTagline,
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
      },
      '-=0.4'
    );
}

/**
 * Animates metric elements with a specified duration for synchronization
 * @param {HTMLElement} metricGroup - The group of metrics to animate
 * @param {number} duration - The duration for the animation to match other animations
 */
function animateMetricsWithDuration(metricGroup, duration) {
  if (!metricGroup) return;

  const groupId = metricGroup.dataset.metricsId || `metrics-${Date.now()}`;

  // Kill any existing animation for this group
  animationManager.killAnimation(groupId);

  // Update metric value formatting before animating
  updateMetricValueFormatting();

  // Ensure the group itself is visible
  gsap.set(metricGroup, { opacity: 1 });

  const metricValues = metricGroup.querySelectorAll('.metric-value');
  const metricLabels = metricGroup.querySelectorAll('.metric-label');
  const metricTagline = metricGroup.querySelector('.metric-tagline');

  // On mobile, skip animation and set final state immediately
  if (window.innerWidth < 1050) {
    gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
    gsap.set(metricLabels, { opacity: 1, y: 0 });
    gsap.set(metricTagline, { opacity: 1, y: 0 });
    return;
  }

  // If duration is 0, set everything instantly to final state
  if (duration === 0) {
    gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
    gsap.set(metricLabels, { opacity: 1, y: 0 });
    gsap.set(metricTagline, { opacity: 1, y: 0 });
    return;
  }

  // Reset metrics to initial state
  gsap.set(metricValues, { opacity: 0, y: 30, scale: 0.9 });
  gsap.set(metricLabels, { opacity: 0, y: 20 });
  gsap.set(metricTagline, { opacity: 0, y: 25 });

  // Create timeline with specified duration for synchronization
  const tl = gsap.timeline({
    id: groupId,
    defaults: {
      ease: 'power2.out',
      force3D: true,
    },
    onComplete: () => {
      // Ensure final visible state
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
      animationManager.metricsAnimations.delete(groupId);
    },
    onInterrupt: () => {
      // If interrupted, force to final visible state
      gsap.set(metricValues, { opacity: 1, y: 0, scale: 1 });
      gsap.set(metricLabels, { opacity: 1, y: 0 });
      gsap.set(metricTagline, { opacity: 1, y: 0 });
      animationManager.metricsAnimations.delete(groupId);
    },
  });

  // Store animation for cleanup
  animationManager.metricsAnimations.set(groupId, tl);

  // Animate with synchronized duration - all elements complete within the specified duration
  const staggerDelay = Math.min(duration * 0.2, 0.12); // Limit stagger to prevent overflow

  tl.to(
    metricValues,
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: duration * 0.8, // Values take 80% of total duration
      stagger: staggerDelay,
      ease: 'back.out(1.2)',
    },
    0
  ) // Start immediately
    .to(
      metricLabels,
      {
        opacity: 1,
        y: 0,
        duration: duration * 0.6, // Labels take 60% of total duration
        stagger: staggerDelay * 0.8,
        ease: 'power2.out',
      },
      duration * 0.2
    ) // Start 20% into the animation
    .to(
      metricTagline,
      {
        opacity: 1,
        y: 0,
        duration: duration * 0.4, // Tagline takes 40% of total duration
        ease: 'power2.out',
      },
      duration * 0.6
    ); // Start 60% into the animation to finish at same time
}

/**
 * Calculates height for a single accordion content element
 * @param {HTMLElement} content - The accordion content element
 */
function recalculateContentHeight(content) {
  const inner = content.querySelector('.accordion-content-inner');
  if (!inner) return;

  // Store original styles
  const originalStyles = {
    visibility: content.style.visibility,
    height: content.style.height,
    opacity: content.style.opacity,
    overflow: content.style.overflow,
    display: content.style.display,
  };

  // Set styles for accurate measurement - keep in normal flow
  content.style.visibility = 'hidden';
  content.style.height = 'auto';
  content.style.opacity = '0';
  content.style.overflow = 'visible';
  content.style.display = 'block';

  // Force layout recalculation before measuring
  content.offsetHeight; // Trigger reflow

  // Measure after ensuring layout is complete - use just the content height
  const contentHeight = inner.scrollHeight;

  // Add mobile padding that we set in CSS (1rem top + 0.75rem bottom = 1.75rem total)
  const isMobile = window.innerWidth < 1050;
  const mobilePadding = isMobile ? 28 : 0; // 1.75rem ≈ 28px at typical font sizes

  // Store the content height with mobile padding accounted for
  contentHeights.set(content, contentHeight + mobilePadding);

  // Restore original styles
  Object.assign(content.style, originalStyles);
}

/**
 * Recalculates heights for all accordion content elements
 * Important for responsive behavior and accurate animations
 */
function recalculateAllContentHeights() {
  const allAccordionItems = document.querySelectorAll('.accordion-item');
  allAccordionItems.forEach((item) => {
    const content = item.querySelector('.accordion-content');
    if (content) {
      recalculateContentHeight(content);
    }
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

          // Ensure all mobile metric elements are at full opacity
          const mobileMetricValues =
            metricGroupClone.querySelectorAll('.metric-value');
          const mobileMetricLabels =
            metricGroupClone.querySelectorAll('.metric-label');
          const mobileMetricTagline =
            metricGroupClone.querySelector('.metric-tagline');

          // Set all mobile metrics to full opacity and proper positioning
          mobileMetricValues.forEach((element) => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0px) scale(1)';
            // Force the correct format for mobile
            if (
              element.textContent === '208,000+' ||
              element.textContent === '208k+'
            ) {
              element.textContent = '208k+';
            }
          });

          mobileMetricLabels.forEach((element) => {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0px)';
          });

          if (mobileMetricTagline) {
            mobileMetricTagline.style.opacity = '1';
            mobileMetricTagline.style.transform = 'translateY(0px)';
          }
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

// Debounce function to prevent excessive resize calls
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Comprehensive resize handler
function handleResize() {
  const isMobile = window.innerWidth < 1050;

  // Update metric formatting first
  updateMetricValueFormatting();

  // Handle responsive accordion layout changes
  handleResponsiveAccordion();

  // Recalculate all content heights for new screen size
  recalculateAllContentHeights();

  // Update heights for currently active accordion items
  const activeAccordionItems = document.querySelectorAll(
    '.accordion-item.active'
  );
  activeAccordionItems.forEach((item) => {
    const content = item.querySelector('.accordion-content');
    if (content) {
      const newHeight = contentHeights.get(content);
      if (newHeight) {
        // Apply the new height immediately to prevent layout jumping
        content.style.height = newHeight + 'px';
      }
    }
  });

  // Handle tab-based metrics restoration when switching from mobile to desktop
  if (!isMobile) {
    // Find the currently active tab
    const activeTab = document.querySelector('.tab-button.active');
    const activeTabId = activeTab ? activeTab.getAttribute('data-tab') : '';

    // Handle all tab contents
    const tabContents = document.querySelectorAll('[data-tab-content]');
    tabContents.forEach((tabContent) => {
      const tabId = tabContent.getAttribute('data-tab-content');
      const isActiveTab = tabId === activeTabId;

      // Find accordion boxes within this tab content
      const accordionBoxes = tabContent.querySelectorAll('.accordion-box');
      accordionBoxes.forEach((box) => {
        const metricGroups = box.querySelectorAll('.metric-group');
        const accordionItems = box.querySelectorAll('.accordion-item');
        const metricsContainer = box.querySelector('.metrics-container');

        // Ensure metrics container is properly set up for desktop
        if (metricsContainer) {
          metricsContainer.style.display = 'flex';
          metricsContainer.style.visibility = 'visible';
          metricsContainer.style.opacity = '1';
        }

        // Restore proper state for each metric group
        metricGroups.forEach((group, index) => {
          const correspondingAccordionItem = accordionItems[index];

          // Reset positioning for desktop
          group.style.position = 'absolute';
          group.style.top = '0';
          group.style.left = '0';
          group.style.width = '100%';
          group.style.height = '100%';

          // For active tab: set visibility based on active accordion item
          // For inactive tabs: hide all metrics
          if (
            isActiveTab &&
            correspondingAccordionItem &&
            correspondingAccordionItem.classList.contains('active')
          ) {
            group.style.visibility = 'visible';
            group.style.opacity = '1';
            group.classList.add('active');

            // Ensure all metric children are visible with proper final state
            const metricValues = group.querySelectorAll('.metric-value');
            const metricLabels = group.querySelectorAll('.metric-label');
            const metricTagline = group.querySelector('.metric-tagline');

            metricValues.forEach((el) => {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0px) scale(1)';
            });
            metricLabels.forEach((el) => {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0px)';
            });
            if (metricTagline) {
              metricTagline.style.opacity = '1';
              metricTagline.style.transform = 'translateY(0px)';
            }
          } else {
            // Hide inactive tab metrics or inactive accordion metrics
            group.style.visibility = 'hidden';
            group.style.opacity = '0';
            group.classList.remove('active');

            // Reset metric children to initial state for clean future animations
            const metricValues = group.querySelectorAll('.metric-value');
            const metricLabels = group.querySelectorAll('.metric-label');
            const metricTagline = group.querySelector('.metric-tagline');

            metricValues.forEach((el) => {
              el.style.opacity = '0';
              el.style.transform = 'translateY(30px) scale(0.9)';
            });
            metricLabels.forEach((el) => {
              el.style.opacity = '0';
              el.style.transform = 'translateY(20px)';
            });
            if (metricTagline) {
              metricTagline.style.opacity = '0';
              metricTagline.style.transform = 'translateY(25px)';
            }
          }
        });
      });
    });
  }
}

// Create debounced version of resize handler
const debouncedHandleResize = debounce(handleResize, 150);

// Add event listener for window resize
window.addEventListener('resize', debouncedHandleResize);

// Run once on load to set initial state
window.addEventListener('DOMContentLoaded', updateMetricValueFormatting);

/**
 * Scrolls element into view with header offset
 * @param {HTMLElement} element - Element to scroll to
 * @param {number} offset - Additional offset (default: 80)
 */
function scrollIntoViewWithOffset(element, offset = 80) {
  if (!element) return;

  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth',
  });
}

// Export all helper functions and utilities
export {
  contentHeights,
  animationManager,
  openAccordionItem,
  closeAccordionItem,
  animateMetrics,
  animateMetricsWithDuration,
  recalculateContentHeight,
  recalculateAllContentHeights,
  handleResponsiveAccordion,
  updateMetricValueFormatting,
  scrollIntoViewWithOffset,
};

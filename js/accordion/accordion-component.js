/**
 * Accordion component functionality
 */

import {
  contentHeights,
  animationManager,
  openAccordionItem,
  closeAccordionItem,
  animateMetrics,
  recalculateAllContentHeights,
  scrollIntoViewWithOffset,
} from './helpers.js';

/**
 * Scrolls an accordion item into view with proper offset
 * @param {HTMLElement} element - Element to scroll to
 */
function scrollToAccordionItem(element) {
  // Only scroll on mobile screens
  if (window.innerWidth >= 1050) return;

  // Use requestAnimationFrame for smooth scrolling
  requestAnimationFrame(() => {
    // Wait for accordion animations to settle before scrolling
    setTimeout(() => {
      // Scroll to the accordion header, not the whole item
      const header = element.querySelector('.accordion-header');
      const targetElement = header || element;

      scrollIntoViewWithOffset(targetElement, 75); // Increased offset to 250px for better mobile positioning
    }, 50);
  });
}

/**
 * Enhanced mobile scroll handler that waits for accordion animation completion
 * @param {HTMLElement} accordionItem - The accordion item that just opened
 */
function scrollToAccordionOnMobile(accordionItem) {
  if (window.innerWidth >= 1050) return;

  // Wait for the accordion opening animation to complete
  const content = accordionItem.querySelector('.accordion-content');
  if (!content) return;

  // Use a combination of timeout and transition end detection
  let scrolled = false;

  // Fallback timeout
  const timeoutId = setTimeout(() => {
    if (!scrolled) {
      scrolled = true;
      scrollToAccordionItem(accordionItem);
    }
  }, 700); // Wait for accordion animation to complete

  // Listen for transition end (more reliable)
  const handleTransitionEnd = (event) => {
    if (
      event.target === content &&
      event.propertyName === 'height' &&
      !scrolled
    ) {
      scrolled = true;
      clearTimeout(timeoutId);
      content.removeEventListener('transitionend', handleTransitionEnd);

      // Small delay after animation completion
      setTimeout(() => {
        scrollToAccordionItem(accordionItem);
      }, 100);
    }
  };

  content.addEventListener('transitionend', handleTransitionEnd);
}

/**
 * Handles mobile metrics animation
 * @param {HTMLElement} currentItem - The currently active accordion item
 * @param {HTMLElement} previousItem - The previously active accordion item
 */
function handleMobileMetrics(currentItem, previousItem) {
  if (window.innerWidth >= 1050) return;

  const currentMobileMetrics = currentItem?.querySelector(
    '.mobile-metric-group'
  );

  if (currentMobileMetrics) {
    // Ensure metrics are visible
    currentMobileMetrics.style.opacity = '1';
    currentMobileMetrics.style.visibility = 'visible';

    // Animate the metrics using GSAP
    const values = currentMobileMetrics.querySelectorAll('.metric-value');
    const labels = currentMobileMetrics.querySelectorAll('.metric-label');
    const tagline = currentMobileMetrics.querySelector('.metric-tagline');

    gsap.fromTo(
      values,
      { opacity: 0, y: 20, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.2)',
        force3D: true,
      }
    );

    gsap.fromTo(
      labels,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        delay: 0.2,
        force3D: true,
      }
    );

    if (tagline) {
      gsap.fromTo(
        tagline,
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          delay: 0.3,
          force3D: true,
        }
      );
    }
  }
}

/**
 * Initializes accordion components with event listeners and animations
 */
function initAccordion() {
  const accordionItems = document.querySelectorAll('.accordion-item');

  // Initialize accordion items with proper IDs for animation tracking
  accordionItems.forEach((item, index) => {
    item.dataset.accordionId = `accordion-item-${index}`;
    const content = item.querySelector('.accordion-content');

    // Set initial state
    if (!item.classList.contains('active')) {
      content.style.height = '0px';
      content.style.opacity = '0';
    } else {
      content.style.height = 'auto';
      content.style.opacity = '1';
    }
  });

  // Pre-calculate all heights
  recalculateAllContentHeights();

  // ScrollTrigger for initial animation
  ScrollTrigger.create({
    trigger: '.accordion-section',
    start: 'top 10%',
    once: true,
    onEnter: () => {
      if (accordionItems.length > 0) {
        const firstItem = accordionItems[0];

        // Use requestAnimationFrame for smooth initialization
        requestAnimationFrame(() => {
          openAccordionItem(firstItem);

          // Show first metric group
          const metricGroups = document.querySelectorAll('.metric-group');
          if (metricGroups.length > 0) {
            metricGroups[0].classList.add('active');
            metricGroups[0].dataset.metricsId = 'metrics-group-0';
            animateMetrics(metricGroups[0]);
          }
        });
      }
    },
  });

  // Add click handlers to all accordion headers
  document.querySelectorAll('.accordion-header').forEach((header) => {
    header.addEventListener('click', () => {
      const parent = header.closest('.accordion-item');
      const isActive = parent.classList.contains('active');

      // If clicking on already active tab, do nothing
      if (isActive) return;

      // Get the accordion container this item belongs to
      const accordionBox = parent.closest('.accordion-box');
      const activeItem = accordionBox.querySelector('.accordion-item.active');

      // Find the index of this item within its accordion group
      const itemsInBox = Array.from(
        accordionBox.querySelectorAll('.accordion-item')
      );
      const index = itemsInBox.indexOf(parent);

      // Kill any existing animations for this accordion box
      itemsInBox.forEach((item) => {
        const itemId = item.dataset.accordionId;
        if (itemId) {
          animationManager.killAnimation(itemId);
        }
      });

      // Handle metrics groups
      const metricGroups = accordionBox.querySelectorAll('.metric-group');
      metricGroups.forEach((group, groupIndex) => {
        group.classList.remove('active');
        const groupId =
          group.dataset.metricsId || `metrics-group-${groupIndex}`;
        group.dataset.metricsId = groupId;
        animationManager.killAnimation(groupId);
        gsap.set(group, { opacity: 0 });
      });

      // Use requestAnimationFrame for smooth state changes
      requestAnimationFrame(() => {
        // Close active item if exists
        if (activeItem && activeItem !== parent) {
          closeAccordionItem(activeItem);
        }

        // Open new item
        openAccordionItem(parent);

        // Activate corresponding metric group
        if (metricGroups[index]) {
          metricGroups[index].classList.add('active');
          // Delay metrics animation slightly to let accordion open
          setTimeout(() => {
            animateMetrics(metricGroups[index]);
          }, 100);
        }

        // Handle mobile metrics
        handleMobileMetrics(parent, activeItem);

        // Use enhanced mobile scroll handler
        scrollToAccordionOnMobile(parent);
      });
    });
  });

  // Handle window resize with debouncing
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      // Kill all animations during resize to prevent conflicts
      animationManager.killAllAnimations();

      // Recalculate heights
      recalculateAllContentHeights();

      // Update active accordion items with new calculated heights
      accordionItems.forEach((item) => {
        if (item.classList.contains('active')) {
          const content = item.querySelector('.accordion-content');
          const newHeight = contentHeights.get(content);
          if (newHeight) {
            content.style.height = newHeight + 'px';
          }
        }
      });
    }, 150);
  });
}

export { initAccordion };

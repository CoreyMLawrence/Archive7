/**
 * Tab content functionality - handles tab switching and accordion interactions
 */

import {
  contentHeights,
  animationManager,
  animateMetrics,
  recalculateAllContentHeights,
  scrollIntoViewWithOffset,
} from './helpers.js';

import { elements } from './tabs-core.js';

/**
 * Handles scroll behavior after tab switching
 * @param {number} scrollPosition - Original scroll position
 */
function handleScrollAfterTabSwitch(scrollPosition) {
  if (window.innerWidth < 1050) {
    // On mobile, scroll tab navigation into view with improved timing
    setTimeout(() => {
      scrollIntoViewWithOffset(elements.tabNav, 100); // Increased offset for better mobile positioning
    }, 100); // Small delay to ensure content is rendered
  } else {
    // On desktop, restore the previous scroll position
    window.scrollTo({
      top: scrollPosition,
      behavior: 'auto',
    });
  }
}

/**
 * Initialize tab content interaction functionality
 */
export function initTabsContent() {
  // Ensure proper initial state - hide all non-active tabs
  const activeTabId =
    document.querySelector('.tab-button.active')?.getAttribute('data-tab') ||
    '';
  elements.tabContents.forEach((content) => {
    if (content.getAttribute('data-tab-content') !== activeTabId) {
      content.classList.add('hidden');
    } else {
      content.classList.remove('hidden');
    }
  });

  // Tab button click handlers
  elements.tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      // Store current scroll position before any changes
      const scrollPosition = window.scrollY;

      const targetTab = button.getAttribute('data-tab');

      // Don't do anything if the tab is already active
      if (button.classList.contains('active')) return;

      // Kill all existing animations
      animationManager.killAllAnimations();

      // Update active state on buttons
      elements.tabButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      // Move the indicator
      if (elements.tabIndicator) {
        elements.tabIndicator.style.width = `${button.offsetWidth}px`;
        elements.tabIndicator.style.transform = `translateX(${button.offsetLeft}px)`;
      }

      // Get current and target accordion boxes
      const currentContent = Array.from(elements.tabContents).find(
        (content) => !content.classList.contains('hidden')
      );
      const targetContent = Array.from(elements.tabContents).find(
        (content) => content.getAttribute('data-tab-content') === targetTab
      );

      if (!targetContent) return;

      // Use requestAnimationFrame for smooth transitions
      requestAnimationFrame(() => {
        // Show the target content first
        targetContent.classList.remove('hidden');

        // Force recalculation of all heights
        recalculateAllContentHeights();

        // Get accordion items for the target content
        const accordionItems = targetContent.querySelectorAll('.accordion-item');

        // Reset all accordion items in this tab
        accordionItems.forEach((item, index) => {
          item.classList.remove('active');
          item.dataset.accordionId = `${targetTab}-accordion-item-${index}`;
          
          const itemContent = item.querySelector('.accordion-content');
          itemContent.style.height = '0px';
          itemContent.style.opacity = '0';

          // Reset text elements
          const textElement = itemContent.querySelector('.accordion-text');
          if (textElement) {
            gsap.set(textElement, { opacity: 0, y: 10 });
          }

          // Reset chevron
          const chevron = item.querySelector('.accordion-icon');
          gsap.set(chevron, { rotation: 0 });
        });

        // Handle metrics groups
        const metricGroups = targetContent.querySelectorAll('.metric-group');
        metricGroups.forEach((group, groupIndex) => {
          group.classList.remove('active');
          group.dataset.metricsId = `${targetTab}-metrics-group-${groupIndex}`;
          gsap.set(group, { opacity: 0 });
        });

        // Open the first accordion item immediately
        const firstItem = accordionItems[0];
        if (firstItem) {
          const accordionContent = firstItem.querySelector('.accordion-content');
          const textElement = accordionContent.querySelector('.accordion-text');
          const chevron = firstItem.querySelector('.accordion-icon');

          // Set active state
          firstItem.classList.add('active');

          // Set content dimensions
          const targetHeight = contentHeights.get(accordionContent);
          if (targetHeight) {
            accordionContent.style.height = targetHeight + 'px';
            accordionContent.style.opacity = '1';
          }

          // Set text state
          if (textElement) {
            gsap.set(textElement, { opacity: 1, y: 0 });
          }

          // Animate chevron
          gsap.to(chevron, {
            rotation: 180,
            duration: 0.5,
            ease: 'back.out(1.7)'
          });

          // Activate first metric group
          const targetMetricGroup = metricGroups[0];
          if (targetMetricGroup) {
            targetMetricGroup.classList.add('active');
            // Delay metrics animation slightly
            setTimeout(() => {
              animateMetrics(targetMetricGroup);
            }, 150);
          }
        }

        // Hide previous content after setup
        if (currentContent && currentContent !== targetContent) {
          setTimeout(() => {
            currentContent.classList.add('hidden');
            handleScrollAfterTabSwitch(scrollPosition);
          }, 50);
        } else {
          handleScrollAfterTabSwitch(scrollPosition);
        }
      });
    });
  });

  // Handle window resize for tab indicator
  window.addEventListener('resize', () => {
    const activeTab = document.querySelector('.tab-button.active');
    if (activeTab && elements.tabIndicator) {
      elements.tabIndicator.style.width = `${activeTab.offsetWidth}px`;
      elements.tabIndicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
      elements.tabIndicator.style.opacity = '1';
    }
  });
}

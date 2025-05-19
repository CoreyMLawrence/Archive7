/**
 * Tab content functionality - handles tab switching and accordion interactions
 */

import {
  contentHeights,
  animateMetrics,
  recalculateAllContentHeights,
} from './helpers.js';

import { elements } from './tabs-core.js';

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

      // IMPORTANT: Show the target content first before hiding the current one
      targetContent.classList.remove('hidden');

      // Force recalculation of all heights to ensure accuracy
      recalculateAllContentHeights();

      // Get accordion items for the target content
      const accordionItems = targetContent.querySelectorAll('.accordion-item');

      // Reset all accordion items in this tab
      accordionItems.forEach((item) => {
        item.classList.remove('active');
        const itemContent = item.querySelector('.accordion-content');
        itemContent.style.height = '0';
        itemContent.style.opacity = '0';

        // Reset text opacity and position - ensure it's hidden
        const textElement = itemContent.querySelector('.accordion-text');
        if (textElement) {
          textElement.style.opacity = '0';
          textElement.style.transform = 'translateY(10px)';
        }

        // Reset chevron
        const chevron = item.querySelector('.accordion-icon');
        gsap.set(chevron, { rotation: 0 });
      });

      // Get metric groups specifically from this tab content
      const metricGroups = targetContent.querySelectorAll('.metric-group');
      metricGroups.forEach((group) => {
        group.classList.remove('active');
        gsap.set(group, { opacity: 0 });
      });

      // Open the first accordion item in this tab IMMEDIATELY
      const firstItem = accordionItems[0];
      if (firstItem) {
        // Find the index of this first item within its parent container
        const accordionItems = Array.from(
          targetContent.querySelectorAll('.accordion-item')
        );
        const index = accordionItems.indexOf(firstItem);

        // Add active class
        firstItem.classList.add('active');

        const accordionContent = firstItem.querySelector('.accordion-content');
        const textElement = accordionContent.querySelector('.accordion-text');
        const chevron = firstItem.querySelector('.accordion-icon');

        // Set height and opacity for content
        accordionContent.style.height = `${contentHeights.get(
          accordionContent
        )}px`;
        accordionContent.style.opacity = '1';

        // Explicitly set text properties
        if (textElement) {
          textElement.style.opacity = '1';
          textElement.style.transform = 'translateY(0)';
          textElement.style.visibility = 'visible';
          textElement.style.display = 'block';
        }

        // Animate chevron
        gsap.to(chevron, {
          rotation: 180,
          duration: 0.6,
          ease: 'back.out(1.7)',
        });

        // Ensure we get the correct metric group for this tab
        const targetMetricGroup = metricGroups[0];
        if (targetMetricGroup) {
          targetMetricGroup.classList.add('active');
          animateMetrics(targetMetricGroup);
        }
      }

      // ONLY NOW hide the previous content AFTER the new one is set up
      if (currentContent && currentContent !== targetContent) {
        // Small timeout to ensure the new content is rendered first
        setTimeout(() => {
          currentContent.classList.add('hidden');

          // On mobile, scroll tab navigation into view
          // On desktop, restore the previous scroll position
          if (window.innerWidth < 1050) {
            // Scroll the tab navigation into view on mobile
            scrollIntoViewWithOffset(elements.tabNav);
          } else {
            // Restore the scroll position on desktop
            window.scrollTo({
              top: scrollPosition,
              behavior: 'auto',
            });
          }
        }, 50);
      } else {
        // On mobile, scroll tab navigation into view
        // On desktop, restore the previous scroll position
        if (window.innerWidth < 1050) {
          // Scroll the tab navigation into view on mobile
          scrollIntoViewWithOffset(elements.tabNav);
        } else {
          // Restore the scroll position on desktop
          window.scrollTo({
            top: scrollPosition,
            behavior: 'auto',
          });
        }
      }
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

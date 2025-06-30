/**
 * Tab content functionality - handles tab switching and accordion interactions
 */

import {
  contentHeights,
  animationManager,
  animateMetrics,
  animateMetricsWithDuration,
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
    // On mobile, let the accordion component handle scrolling to avoid conflicts
    // The accordion-component.js scrollToAccordionOnMobile function will handle this
    return;
  } else {
    // On desktop, restore the previous scroll position
    window.scrollTo({
      top: scrollPosition,
      behavior: 'auto',
    });
  }
}

/**
 * Creates a synchronized tab transition to prevent container height changes
 * @param {HTMLElement} currentContent - The currently active tab content
 * @param {HTMLElement} targetContent - The target tab content to show
 * @param {string} targetTab - The target tab identifier
 * @param {number} scrollPosition - Original scroll position
 */
function createSynchronizedTabTransition(
  currentContent,
  targetContent,
  targetTab,
  scrollPosition
) {
  // Show target content first for accurate measurement
  targetContent.classList.remove('hidden');
  targetContent.style.opacity = '1'; // Keep accordion background visible

  // Force recalculation of heights for target content
  recalculateAllContentHeights();

  // Get container element for height management
  const accordionContainer =
    targetContent.closest('.accordion-section') || targetContent;

  // Setup target content initial state
  const targetAccordionItems =
    targetContent.querySelectorAll('.accordion-item');
  const targetFirstItem = targetAccordionItems[0];
  const targetFirstContent =
    targetFirstItem?.querySelector('.accordion-content');
  const targetMetricGroups = targetContent.querySelectorAll('.metric-group');

  // Get the content elements that should fade (not the background)
  const currentAccordionItems =
    currentContent?.querySelectorAll('.accordion-item') || [];
  const currentMetricGroups =
    currentContent?.querySelectorAll('.metric-group') || [];

  // Pre-calculate the target height for smooth container transition
  let targetContainerHeight = 0;
  if (targetFirstContent) {
    // Force height calculation if not already done
    if (!contentHeights.has(targetFirstContent)) {
      const inner = targetFirstContent.querySelector(
        '.accordion-content-inner'
      );
      if (inner) {
        const isMobile = window.innerWidth < 1050;
        const extraSpacing = isMobile ? 10 : 50; // Match the helper function
        const measuredHeight = Math.max(
          inner.scrollHeight + extraSpacing,
          isMobile ? 60 : 120
        );
        contentHeights.set(targetFirstContent, measuredHeight);
      }
    }
    targetContainerHeight = contentHeights.get(targetFirstContent) || 80;
  }

  // Pre-calculate and set container height to prevent jumping
  const containerBox = targetContent.closest('.accordion-box');
  if (containerBox && currentContent) {
    // Get the current container height
    const currentBox = currentContent.closest('.accordion-box');
    const currentContainerHeight = currentBox
      ? currentBox.offsetHeight
      : containerBox.offsetHeight;

    // Calculate target container height (content + padding + margins)
    const containerPadding = 120; // Account for accordion-box padding (3rem * 2 = 96px + extra)
    const finalContainerHeight = targetContainerHeight + containerPadding;

    // Only change height if heights are significantly different (prevents micro-jumps)
    if (Math.abs(currentContainerHeight - finalContainerHeight) > 20) {
      // Set height instantly to target height
      containerBox.style.height = finalContainerHeight + 'px';

      // Remove explicit height immediately for responsiveness
      setTimeout(() => {
        containerBox.style.height = '';
      }, 1);
    }
  }

  // Reset all accordion items in target tab to closed state
  targetAccordionItems.forEach((item, index) => {
    item.classList.remove('active');
    item.dataset.accordionId = `${targetTab}-accordion-item-${index}`;

    const itemContent = item.querySelector('.accordion-content');
    itemContent.style.height = '0px';
    itemContent.style.opacity = '0';

    const textElement = itemContent.querySelector('.accordion-text');
    if (textElement) {
      gsap.set(textElement, { opacity: 0, y: 10 });
    }

    const chevron = item.querySelector('.accordion-icon');
    gsap.set(chevron, { rotation: 0 });

    // Start with accordion items invisible
    gsap.set(item, { opacity: 0 });
  });

  // Setup target metrics groups (start invisible)
  targetMetricGroups.forEach((group, groupIndex) => {
    group.classList.remove('active');
    group.dataset.metricsId = `${targetTab}-metrics-group-${groupIndex}`;
    gsap.set(group, { opacity: 0 });
  });
  // Create instant transition - no animation delays
  const transitionDuration = 0; // Instant transition
  const contentAnimationDuration = 0; // Instant accordion animations
  const synchronizedStartTime = 0; // No delay

  const tl = gsap.timeline({
    onComplete: () => {
      // Clean up by hiding previous content
      if (currentContent) {
        currentContent.classList.add('hidden');
        // Reset opacity of current content for future use
        currentAccordionItems.forEach((item) => {
          gsap.set(item, { opacity: 1 });
        });
      }

      handleScrollAfterTabSwitch(scrollPosition);
    },
  });

  // Instant fade out of current accordion items and metrics
  if (currentContent) {
    tl.to(
      currentAccordionItems,
      {
        opacity: 0,
        duration: 0, // Instant
        ease: 'none',
        stagger: 0, // No stagger
      },
      0
    ).to(
      currentMetricGroups,
      {
        opacity: 0,
        duration: 0, // Instant
        ease: 'none',
      },
      0
    );
  }

  // Instant fade in of target accordion items
  tl.to(
    targetAccordionItems,
    {
      opacity: 1,
      duration: 0, // Instant
      ease: 'none',
      stagger: 0, // No stagger
    },
    0
  );

  // CRITICAL: Handle accordion height changes with perfect synchronization
  if (currentContent && targetFirstItem && targetFirstContent) {
    // Get current open accordion item to close
    const currentOpenItem = currentContent.querySelector(
      '.accordion-item.active'
    );
    const currentOpenContent =
      currentOpenItem?.querySelector('.accordion-content');

    // Get target height for new accordion
    let targetHeight = contentHeights.get(targetFirstContent);
    if (!targetHeight || targetHeight < 50) {
      const inner = targetFirstContent.querySelector(
        '.accordion-content-inner'
      );
      if (inner) {
        const isMobile = window.innerWidth < 1050;
        const extraSpacing = isMobile ? 10 : 50; // Match helper function
        const measuredHeight = Math.max(
          inner.scrollHeight + extraSpacing,
          isMobile ? 60 : 120
        );
        contentHeights.set(targetFirstContent, measuredHeight);
        targetHeight = measuredHeight;
      }
    }

    // MATHEMATICALLY SYNCHRONIZED ACCORDION ANIMATION - perfect height transfer
    if (currentOpenContent && targetFirstContent) {
      // Get the current height of the open accordion
      const currentHeight =
        contentHeights.get(currentOpenContent) ||
        currentOpenContent.offsetHeight;

      // Create a master timeline that controls both accordions simultaneously
      const syncDuration = 0.2; // Reduced from 0.4s to 0.2s for faster tab transitions

      // Create the synchronized animation using a single timeline
      tl.to(
        {},
        {
          duration: syncDuration,
          ease: 'power2.inOut',
          onUpdate: function () {
            const progress = this.progress(); // 0 to 1

            // Calculate heights: as one closes (decreases), the other opens (increases)
            const closingHeight = currentHeight * (1 - progress); // Decreases from currentHeight to 0
            const openingHeight = targetHeight * progress; // Increases from 0 to targetHeight

            // Apply heights simultaneously
            if (currentOpenContent) {
              currentOpenContent.style.height = closingHeight + 'px';
              currentOpenContent.style.opacity = 1 - progress;
            }

            if (targetFirstContent) {
              targetFirstContent.style.height = openingHeight + 'px';
              targetFirstContent.style.opacity = progress;
            }
          },
          onStart: () => {
            // Set initial states
            targetFirstItem.classList.add('active');
            if (currentOpenItem) {
              // Don't remove active class yet, wait for animation to complete
            }
          },
          onComplete: () => {
            // Clean up final states
            if (currentOpenItem) {
              currentOpenItem.classList.remove('active');
              currentOpenContent.style.height = '0px';
              currentOpenContent.style.opacity = '0';
            }
            targetFirstContent.style.height = targetHeight + 'px';
            targetFirstContent.style.opacity = '1';
          },
        },
        0
      );

      // Animate text content with the same mathematical precision
      if (currentOpenContent) {
        const currentText = currentOpenContent.querySelector('.accordion-text');
        if (currentText) {
          tl.to(
            currentText,
            {
              opacity: 0,
              y: -10,
              duration: syncDuration * 0.3, // Fade out quickly at the start
              ease: 'power2.in',
            },
            0
          );
        }
      }

      const targetText = targetFirstContent.querySelector('.accordion-text');
      if (targetText) {
        tl.fromTo(
          targetText,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: syncDuration * 0.4, // Fade in during the middle/end
            ease: 'power2.out',
          },
          syncDuration * 0.6 // Start when accordion is 60% open
        );
      }

      // Animate chevrons with perfect synchronization
      if (currentOpenItem) {
        const currentChevron = currentOpenItem.querySelector('.accordion-icon');
        tl.to(
          currentChevron,
          {
            rotation: 0,
            duration: syncDuration,
            ease: 'power2.inOut',
          },
          0
        );
      }

      const targetChevron = targetFirstItem.querySelector('.accordion-icon');
      tl.to(
        targetChevron,
        {
          rotation: 180,
          duration: syncDuration,
          ease: 'power2.inOut',
        },
        0
      );
    }
  }

  // Handle metrics transition synchronized with accordion timing
  if (targetMetricGroups[0]) {
    tl.call(
      () => {
        targetMetricGroups[0].classList.add('active');
        // Start metrics animation with duration matching accordion (0.2s for perfect sync)
        animateMetricsWithDuration(targetMetricGroups[0], 0.2);
      },
      [],
      0
    );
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

      // Create synchronized tab transition to prevent container height changes
      createSynchronizedTabTransition(
        currentContent,
        targetContent,
        targetTab,
        scrollPosition
      );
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

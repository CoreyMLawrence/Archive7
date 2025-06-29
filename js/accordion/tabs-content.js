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
 * Creates a synchronized tab transition to prevent container height changes
 * @param {HTMLElement} currentContent - The currently active tab content
 * @param {HTMLElement} targetContent - The target tab content to show
 * @param {string} targetTab - The target tab identifier
 * @param {number} scrollPosition - Original scroll position
 */
function createSynchronizedTabTransition(currentContent, targetContent, targetTab, scrollPosition) {
  // Show target content first for accurate measurement
  targetContent.classList.remove('hidden');
  targetContent.style.opacity = '1'; // Keep accordion background visible
  
  // Force recalculation of heights for target content
  recalculateAllContentHeights();
  
  // Setup target content initial state
  const targetAccordionItems = targetContent.querySelectorAll('.accordion-item');
  const targetFirstItem = targetAccordionItems[0];
  const targetFirstContent = targetFirstItem?.querySelector('.accordion-content');
  const targetMetricGroups = targetContent.querySelectorAll('.metric-group');
  
  // Get the content elements that should fade (not the background)
  const currentAccordionItems = currentContent?.querySelectorAll('.accordion-item') || [];
  const currentMetricGroups = currentContent?.querySelectorAll('.metric-group') || [];
  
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
  
  // Create the transition timeline - fade content, not background
  const transitionDuration = 0.6;
  const tl = gsap.timeline({
    onComplete: () => {
      // Clean up by hiding previous content
      if (currentContent) {
        currentContent.classList.add('hidden');
        // Reset opacity of current content for future use
        currentAccordionItems.forEach(item => {
          gsap.set(item, { opacity: 1 });
        });
      }
      
      handleScrollAfterTabSwitch(scrollPosition);
    }
  });
  
  // Fade out current accordion items and metrics
  if (currentContent) {
    tl.to(currentAccordionItems, {
      opacity: 0,
      duration: transitionDuration * 0.3,
      ease: 'power2.out',
      stagger: 0.05
    }, 0)
    .to(currentMetricGroups, {
      opacity: 0,
      duration: transitionDuration * 0.2,
      ease: 'power2.out'
    }, 0);
  }
  
  // Fade in target accordion items
  tl.to(targetAccordionItems, {
    opacity: 1,
    duration: transitionDuration * 0.3,
    ease: 'power2.in',
    stagger: 0.05
  }, transitionDuration * 0.2);
  
  // Open the first accordion item in the target tab with precise height
  if (targetFirstItem && targetFirstContent) {
    const targetHeight = contentHeights.get(targetFirstContent);
    
    // Double-check height by measuring again if needed
    if (!targetHeight || targetHeight < 100) {
      // Force another measurement if height seems too small
      const inner = targetFirstContent.querySelector('.accordion-content-inner');
      if (inner) {
        const measuredHeight = Math.max(inner.scrollHeight + 80, 200); // Minimum 200px
        contentHeights.set(targetFirstContent, measuredHeight);
      }
    }
    
    const finalHeight = contentHeights.get(targetFirstContent);
    
    tl.call(() => {
      targetFirstItem.classList.add('active');
    }, [], transitionDuration * 0.4)
    .to(targetFirstContent, {
      height: finalHeight + 'px',
      opacity: 1,
      duration: transitionDuration * 0.5,
      ease: 'power2.inOut'
    }, transitionDuration * 0.4)
    .to(targetFirstItem.querySelector('.accordion-icon'), {
      rotation: 180,
      duration: transitionDuration * 0.4,
      ease: 'back.out(1.7)'
    }, transitionDuration * 0.4);
    
    // Animate text content
    const textElement = targetFirstContent.querySelector('.accordion-text');
    if (textElement) {
      tl.to(textElement, {
        opacity: 1,
        y: 0,
        duration: transitionDuration * 0.3,
        ease: 'power2.out'
      }, transitionDuration * 0.6);
    }
  }
  
  // Handle metrics transition with delay
  if (targetMetricGroups[0]) {
    tl.call(() => {
      targetMetricGroups[0].classList.add('active');
      // Small delay before animating metrics
      setTimeout(() => {
        animateMetrics(targetMetricGroups[0]);
      }, 100);
    }, [], transitionDuration * 0.8);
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
      createSynchronizedTabTransition(currentContent, targetContent, targetTab, scrollPosition);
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

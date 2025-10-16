/**
 * ScrollTrigger Utilities
 * Global utilities for managing GSAP ScrollTrigger refreshes
 * 
 * IMPORTANT: Call refreshScrollTriggers() whenever dynamic content changes affect page layout:
 * - Filtering/hiding/showing content
 * - Adding/removing DOM elements
 * - Changing element heights
 * - Toggling accordion panels
 * - Loading dynamic content
 */

(function () {
  'use strict';

  /**
   * Refresh all ScrollTrigger instances
   * Call this after any dynamic content changes that affect page layout
   * 
   * @param {number} delay - Optional delay in ms before refreshing (default: 0)
   * @returns {void}
   */
  function refreshScrollTriggers(delay = 0) {
    if (typeof ScrollTrigger === 'undefined') {
      console.warn('ScrollTrigger is not loaded');
      return;
    }

    if (delay > 0) {
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, delay);
    } else {
      // Use requestAnimationFrame for smoother execution
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  }

  /**
   * Refresh ScrollTriggers after animation completes
   * Useful when you want to refresh after a GSAP timeline finishes
   * 
   * @param {gsap.core.Timeline} timeline - GSAP timeline
   * @returns {void}
   */
  function refreshAfterAnimation(timeline) {
    if (!timeline || typeof timeline.eventCallback !== 'function') {
      console.warn('Invalid timeline provided');
      return;
    }

    timeline.eventCallback('onComplete', () => {
      refreshScrollTriggers();
    });
  }

  /**
   * Debounced ScrollTrigger refresh for resize events
   * 
   * @param {number} wait - Debounce delay in ms (default: 250)
   * @returns {Function} - Debounced refresh function
   */
  function createDebouncedRefresh(wait = 250) {
    let timeout;
    return function () {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        refreshScrollTriggers();
      }, wait);
    };
  }

  /**
   * Setup automatic refresh on window resize
   * Call this once during initialization
   * 
   * @param {number} debounceDelay - Debounce delay in ms (default: 250)
   * @returns {Function} - Cleanup function to remove the listener
   */
  function setupResizeRefresh(debounceDelay = 250) {
    const debouncedRefresh = createDebouncedRefresh(debounceDelay);
    window.addEventListener('resize', debouncedRefresh);

    // Return cleanup function
    return () => {
      window.removeEventListener('resize', debouncedRefresh);
    };
  }

  /**
   * Observe DOM mutations and refresh ScrollTrigger
   * Useful for observing a container where content is dynamically added/removed
   * 
   * @param {HTMLElement} element - Element to observe
   * @param {Object} options - MutationObserver options
   * @returns {MutationObserver} - Observer instance (call .disconnect() to stop)
   */
  function observeAndRefresh(element, options = {}) {
    if (!element) {
      console.warn('No element provided to observe');
      return null;
    }

    const defaultOptions = {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
      ...options,
    };

    const observer = new MutationObserver(() => {
      refreshScrollTriggers(100); // Small delay to let DOM settle
    });

    observer.observe(element, defaultOptions);
    return observer;
  }

  /**
   * Kill all ScrollTrigger instances
   * Useful for cleanup before re-initializing
   * 
   * @returns {void}
   */
  function killAllScrollTriggers() {
    if (typeof ScrollTrigger === 'undefined') {
      return;
    }

    ScrollTrigger.getAll().forEach((trigger) => {
      trigger.kill();
    });
  }

  /**
   * Refresh ScrollTriggers for a specific trigger element
   * 
   * @param {string|HTMLElement} trigger - Selector or element
   * @returns {void}
   */
  function refreshTrigger(trigger) {
    if (typeof ScrollTrigger === 'undefined') {
      return;
    }

    const triggers = ScrollTrigger.getAll();
    triggers.forEach((st) => {
      if (
        st.trigger === trigger ||
        (typeof trigger === 'string' && st.trigger.matches(trigger))
      ) {
        st.refresh();
      }
    });
  }

  // Expose utilities globally
  window.ScrollTriggerUtils = {
    refresh: refreshScrollTriggers,
    refreshAfterAnimation: refreshAfterAnimation,
    setupResizeRefresh: setupResizeRefresh,
    observeAndRefresh: observeAndRefresh,
    killAll: killAllScrollTriggers,
    refreshTrigger: refreshTrigger,
    createDebouncedRefresh: createDebouncedRefresh,
  };

  // Log availability
  if (typeof ScrollTrigger !== 'undefined') {
    console.log('✓ ScrollTrigger utilities loaded');
  }
})();

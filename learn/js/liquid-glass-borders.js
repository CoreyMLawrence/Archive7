/**
 * Apple Liquid Glass Border Refraction Effect
 * Creates animated gradient borders that simulate light refraction through glass
 * Optimized with proper cleanup and performance management
 */

(function () {
  'use strict';

  // Store animation frames and event listeners for cleanup
  const resources = {
    animationFrames: [],
    eventListeners: [],
  };

  let isActive = false;

  /**
   * Add event listener with automatic cleanup tracking
   */
  function addTrackedListener(element, event, handler, options) {
    element.addEventListener(event, handler, options);
    resources.eventListeners.push({ element, event, handler, options });
  }

  /**
   * Animated border gradient angle
   * Slowly rotates the gradient to create a living, breathing glass effect
   */
  function initAnimatedBorders() {
    const glassElements = document.querySelectorAll(
      '.learn-hero, .learn-post, .learn-post__cta, .learn-post__category, .learn-post__date, .learn-post__reading-time'
    );

    glassElements.forEach((element, index) => {
      // Offset each element's animation for variety
      const offset = index * 30;
      let angle = offset;
      let rafId = null;

      // Animate the border gradient angle
      function updateAngle() {
        if (!isActive) return;

        angle = (angle + 0.5) % 360;
        element.style.setProperty('--border-angle', `${angle}deg`);
        rafId = requestAnimationFrame(updateAngle);
        resources.animationFrames.push(rafId);
      }

      // Start animation
      updateAngle();
    });
  }

  /**
   * Mouse-responsive border intensity
   * Border becomes more prominent when hovering
   */
  function initInteractiveBorders() {
    const glassElements = document.querySelectorAll(
      '.learn-hero, .learn-post, .learn-post__cta, .learn-post__category, .learn-post__date, .learn-post__reading-time'
    );

    glassElements.forEach((element) => {
      const handleMouseEnter = function () {
        this.style.setProperty('--border-opacity', '1');
      };

      const handleMouseLeave = function () {
        // Hero gets slightly lower opacity when not hovered
        const defaultOpacity = this.classList.contains('learn-hero')
          ? '0.6'
          : '0.7';
        this.style.setProperty('--border-opacity', defaultOpacity);
      };

      // Track mouse position for directional gradient
      const handleMouseMove = function (e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate angle from center
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const angleRad = Math.atan2(y - centerY, x - centerX);
        const angleDeg = (angleRad * 180) / Math.PI + 90;

        this.style.setProperty('--border-angle', `${angleDeg}deg`);
      };

      addTrackedListener(element, 'mouseenter', handleMouseEnter);
      addTrackedListener(element, 'mouseleave', handleMouseLeave);
      addTrackedListener(element, 'mousemove', handleMouseMove);
    });
  }

  /**
   * Cleanup function
   * Cancel all animation frames and remove event listeners
   */
  function cleanup() {
    isActive = false;

    // Cancel all animation frames
    resources.animationFrames.forEach((frameId) => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    });

    // Remove all event listeners
    resources.eventListeners.forEach(({ element, event, handler, options }) => {
      element.removeEventListener(event, handler, options);
    });

    // Clear arrays
    resources.animationFrames = [];
    resources.eventListeners = [];
  }

  /**
   * Initialize all border effects
   */
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        isActive = true;
        initAnimatedBorders();
        initInteractiveBorders();
      });
    } else {
      isActive = true;
      initAnimatedBorders();
      initInteractiveBorders();
    }
  }

  /**
   * Public API
   */
  window.LiquidGlassBorders = {
    init: init,
    cleanup: cleanup,
  };

  // Auto-initialize
  init();

  // Cleanup on page unload
  window.addEventListener('beforeunload', cleanup);
})();

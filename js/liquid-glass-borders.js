/**
 * Apple Liquid Glass Border Refraction Effect
 * Creates animated gradient borders that simulate light refraction through glass
 */

(function () {
  'use strict';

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

      // Animate the border gradient angle
      function animateBorder() {
        let angle = offset;

        function updateAngle() {
          angle = (angle + 0.5) % 360;
          element.style.setProperty('--border-angle', `${angle}deg`);
          requestAnimationFrame(updateAngle);
        }

        updateAngle();
      }

      // Start animation
      animateBorder();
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
      element.addEventListener('mouseenter', function () {
        this.style.setProperty('--border-opacity', '1');
      });

      element.addEventListener('mouseleave', function () {
        // Hero gets slightly lower opacity when not hovered
        const defaultOpacity = element.classList.contains('learn-hero') ? '0.6' : '0.7';
        this.style.setProperty('--border-opacity', defaultOpacity);
      });

      // Track mouse position for directional gradient
      element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate angle from center
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const angleRad = Math.atan2(y - centerY, x - centerX);
        const angleDeg = (angleRad * 180) / Math.PI + 90;

        element.style.setProperty('--border-angle', `${angleDeg}deg`);
      });
    });
  }

  /**
   * Initialize all border effects
   */
  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        initAnimatedBorders();
        initInteractiveBorders();
      });
    } else {
      initAnimatedBorders();
      initInteractiveBorders();
    }
  }

  // Auto-initialize
  init();
})();

/**
 * Related Properties Animation JavaScript
 * Scroll trigger animation for the related properties section
 */

// Wait for both DOM and GSAP to be ready
function waitForGSAP() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    console.log(
      '🎬 GSAP and ScrollTrigger ready, initializing related properties animation'
    );
    initRelatedPropertiesAnimation();
  } else {
    console.log('⏳ Waiting for GSAP and ScrollTrigger...');
    setTimeout(waitForGSAP, 100);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  console.log('📄 DOM ready, checking for GSAP...');
  waitForGSAP();
});

function initRelatedPropertiesAnimation() {
  const relatedPropertiesSection = document.querySelector(
    '.related-properties-section'
  );

  if (!relatedPropertiesSection) {
    return;
  }

  // Set initial state
  gsap.set(relatedPropertiesSection, {
    opacity: 0,
    y: 30,
    clearProps: 'transition', // Clear any existing transitions
  });

  // Create scroll trigger for related properties section animation
  gsap.to(relatedPropertiesSection, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: relatedPropertiesSection,
      start: 'top 88%', // Trigger when 12% of container is in view
      toggleActions: 'play none none reverse',
    },
  });
}

// Function to manually trigger related properties section animation (for testing)
function animateRelatedPropertiesSection() {
  const relatedPropertiesSection = document.querySelector(
    '.related-properties-section'
  );
  if (relatedPropertiesSection) {
    gsap.fromTo(
      relatedPropertiesSection,
      {
        opacity: 0,
        y: 30,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
      }
    );
  }
}

// Export functions for use in other modules
window.relatedPropertiesAnimation = {
  init: initRelatedPropertiesAnimation,
  animate: animateRelatedPropertiesSection,
};

/**
 * Property Map Animation JavaScript
 * Scroll trigger animation for the property map section
 */

// Wait for both DOM and GSAP to be ready
function waitForGSAP() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    console.log(
      '🎬 GSAP and ScrollTrigger ready, initializing property map animation'
    );
    initPropertyMapAnimation();
  } else {
    console.log('⏳ Waiting for GSAP and ScrollTrigger...');
    setTimeout(waitForGSAP, 100);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  console.log('📄 DOM ready, checking for GSAP...');
  waitForGSAP();
});

function initPropertyMapAnimation() {
  const propertyMapSection = document.querySelector('.property-map-section');
  if (!propertyMapSection) return;

  // Clear CSS transitions before animating
  propertyMapSection.style.transition = 'none';

  // Set initial state
  gsap.set(propertyMapSection, { opacity: 0, y: 30, force3D: true });

  // Animate section in
  gsap.to(propertyMapSection, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    force3D: true,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: propertyMapSection,
      start: 'top 80%',
      toggleActions: 'play none none reverse',
    },
  });
}

// Function to manually trigger property map section animation (for testing)
function animatePropertyMapSection() {
  const propertyMapSection = document.querySelector('.property-map-section');
  if (!propertyMapSection) return;

  // Clear CSS transitions before animating
  propertyMapSection.style.transition = 'none';

  gsap.set(propertyMapSection, { opacity: 0, y: 30, force3D: true });
  gsap.to(propertyMapSection, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    force3D: true,
    ease: 'power2.out',
  });
}

// Export functions for use in other modules
window.propertyMapAnimation = {
  init: initPropertyMapAnimation,
  animate: animatePropertyMapSection,
};

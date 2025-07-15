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
  if (!relatedPropertiesSection) return;
  const cards = relatedPropertiesSection.querySelectorAll(
    '.related-property-card'
  );

  // Clear CSS transitions before animating
  relatedPropertiesSection.style.transition = 'none';
  cards.forEach((card) => {
    card.style.transition = 'none';
  });

  // Set initial state
  gsap.set(relatedPropertiesSection, { opacity: 0, y: 30, force3D: true });
  gsap.set(cards, { opacity: 0, y: 30, force3D: true });

  // Animate section in, then cards
  gsap.to(relatedPropertiesSection, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    force3D: true,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: relatedPropertiesSection,
      start: 'top 80%',
      toggleActions: 'play none none reverse',
      onEnter: () => {
        gsap.to(cards, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          force3D: true,
          ease: 'power2.out',
        });
      },
      onEnterBack: () => {
        gsap.to(cards, {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          force3D: true,
          ease: 'power2.out',
        });
      },
    },
  });
}

// Function to manually trigger related properties section animation (for testing)
function animateRelatedPropertiesSection() {
  const relatedPropertiesSection = document.querySelector(
    '.related-properties-section'
  );
  if (!relatedPropertiesSection) return;
  const cards = relatedPropertiesSection.querySelectorAll(
    '.related-property-card'
  );

  // Clear CSS transitions before animating
  relatedPropertiesSection.style.transition = 'none';
  cards.forEach((card) => {
    card.style.transition = 'none';
  });

  gsap.set(relatedPropertiesSection, { opacity: 0, y: 30, force3D: true });
  gsap.set(cards, { opacity: 0, y: 30, force3D: true });
  gsap.to(relatedPropertiesSection, {
    opacity: 1,
    y: 0,
    duration: 0.5,
    force3D: true,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.08,
        force3D: true,
        ease: 'power2.out',
      });
    },
  });
}

// Export functions for use in other modules
window.relatedPropertiesAnimation = {
  init: initRelatedPropertiesAnimation,
  animate: animateRelatedPropertiesSection,
};

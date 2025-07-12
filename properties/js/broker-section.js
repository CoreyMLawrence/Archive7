/**
 * Broker Section JavaScript
 * Simple scroll trigger animation for the broker section
 */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize broker section animations
  initBrokerSection();
});

function initBrokerSection() {
  const brokerSection = document.querySelector('.broker-section');

  if (!brokerSection) {
    console.log('Broker section not found, skipping initialization');
    return;
  }

  // Set initial state
  gsap.set(brokerSection, {
    opacity: 0,
    y: 30,
  });

  // Create scroll trigger for broker section animation
  gsap.to(brokerSection, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: brokerSection,
      start: 'top 70%', // Trigger when 30% of container is in view
      toggleActions: 'play none none reverse',
    },
  });
}

// Function to manually trigger broker section animation (for testing)
function animateBrokerSection() {
  const brokerSection = document.querySelector('.broker-section');
  if (brokerSection) {
    gsap.fromTo(
      brokerSection,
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
window.brokerSection = {
  init: initBrokerSection,
  animate: animateBrokerSection,
};

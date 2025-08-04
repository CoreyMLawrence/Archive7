/**
 * @fileoverview Handles animations for the map section, separate from map loading
 */

// Import the map legend refresh function
import { refreshMapLegendScrollTrigger } from '../map-legend.js';

document.addEventListener('DOMContentLoaded', () => {
  // console.log('Map animation module loaded');

  // Set up animations using GSAP if available, otherwise use basic visibility
  if (window.ScrollTrigger && window.gsap) {
    // console.log('Using GSAP animations for map');
    setupMapRevealAnimation();
  } else {
    // console.log('No GSAP available, showing map without animations');
    showMapWithoutAnimation();
  }

  // Listen for map loaded event to add additional class
  window.addEventListener('mapLoaded', () => {
    // console.log('Map fully loaded event received');
  });
});

/**
 * Sets up GSAP ScrollTrigger animation for map section
 */
function setupMapRevealAnimation() {
  // Create a simple scroll trigger for the entire section
  ScrollTrigger.create({
    trigger: '.map-container',
    start: 'top 80%',
    onEnter: () => {
      // console.log('Map section entered viewport, triggering animation');
      animateMapSection();
    },
    once: true,
  });
}

/**
 * Animates the map section elements using GSAP with circular expansion
 */
function animateMapSection() {
  const mapContainer = document.querySelector('.map-container');
  const mapWrapper = document.querySelector('.map-wrapper');
  const mapHeader = document.querySelector('.map-header .section-title'); // Updated selector

  if (!mapContainer || !mapWrapper) {
    console.error('Map container or wrapper element not found');
    return;
  }

  // Create a master timeline for all map animations
  const masterTimeline = gsap.timeline();

  // Set initial states explicitly
  gsap.set(mapContainer, {
    opacity: 0.4,
  });

  // Use a very high value for borderRadius to ensure it starts as a perfect circle
  gsap.set(mapWrapper, {
    scale: 0.2,
    y: 40,
    opacity: 0.3,
    borderRadius: '1000px',
  });

  // Set only the header now, no subheading
  gsap.set(mapHeader, {
    opacity: 0,
    y: 20,
  });

  // 1. First animate the container opacity
  masterTimeline.to(mapContainer, {
    opacity: 1,
    duration: 1,
    ease: 'power2.out',
  });

  // 2. Animate the map wrapper expansion - with EXACT same duration for all properties
  const EXPANSION_DURATION = 1.2;
  masterTimeline.to(
    mapWrapper,
    {
      scale: 1,
      y: 0,
      opacity: 1,
      borderRadius: '1rem',
      duration: EXPANSION_DURATION,
      ease: 'back.out(1.5)', // Using same easing for all properties
      onComplete: () => {
        // console.log('Map expansion complete, adding shimmer');
        setTimeout(() => addShimmerEffect(mapWrapper), 100);

        // Refresh map legend ScrollTrigger after layout changes
        if (typeof refreshMapLegendScrollTrigger === 'function') {
          refreshMapLegendScrollTrigger();
        }
      },
    },
    '-=0.5' // Start slightly before the container animation finishes
  );

  // 3. Finally animate only the header text element (no subheading)
  masterTimeline.to(
    mapHeader,
    {
      y: 0,
      opacity: 0.9,
      duration: 0.8,
      ease: 'power2.out',
    },
    '-=0.7'
  );

  // console.log('GSAP map animation timeline started');
}

/**
 * Adds a shimmer effect to the map wrapper
 * @param {HTMLElement} mapWrapper - The map wrapper element
 */
function addShimmerEffect(mapWrapper) {
  // Add shimmer class to trigger the CSS animation
  mapWrapper.classList.add('shimmer');

  // Remove shimmer class after animation completes
  setTimeout(() => {
    mapWrapper.classList.remove('shimmer');
  }, 2000);
}

/**
 * Fallback function when GSAP is not available - just show the map without animations
 */
function showMapWithoutAnimation() {
  const mapContainer = document.querySelector('.map-container');
  const mapWrapper = document.querySelector('.map-wrapper');

  if (mapContainer && mapWrapper) {
    // Just show everything without animations
    gsap.set(mapContainer, { opacity: 1 });
    gsap.set(mapWrapper, {
      opacity: 1,
      scale: 1,
      y: 0,
      borderRadius: '1rem',
    });

    // Update selector for the header
    const mapHeader = document.querySelector('.map-header .section-title');
    if (mapHeader) mapHeader.style.opacity = 0.9;
  }
}

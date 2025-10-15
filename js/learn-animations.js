/**
 * AG Learn - GSAP Animation Controller
 * Optimized animations with proper cleanup and performance
 * Uses timelines for better control and GPU acceleration
 */

(function () {
  'use strict';

  // Check for GSAP availability
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn(
      'GSAP or ScrollTrigger not loaded. Learn animations disabled.'
    );
    return;
  }

  // Register ScrollTrigger plugin
  gsap.registerPlugin(ScrollTrigger);

  // Configuration
  const config = {
    defaultDuration: 0.8,
    defaultEase: 'power3.out',
    staggerAmount: 0.15,
    scrollStart: 'top 80%',
    scrollEnd: 'bottom 20%',
  };

  // Store all timelines and scroll triggers for cleanup
  const animations = {
    timelines: [],
    scrollTriggers: [],
  };

  /**
   * Initialize all animations when DOM is ready
   */
  function init() {
    // Wait for page load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAnimations);
    } else {
      initAnimations();
    }
  }

  /**
   * Main animation initialization
   */
  function initAnimations() {
    // Set up all animations
    animateHero();
    animateFeaturedPost();
    animatePostGrid();
    animateNewsletter();
    setupParallaxEffects();

    // Refresh ScrollTrigger after all animations are set up
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  /**
   * Hero Section Animation
   * Entrance animation with staggered elements
   */
  function animateHero() {
    const hero = document.querySelector('.learn-hero');
    if (!hero) return;

    const brand = hero.querySelector('.learn-hero__brand');
    const title = hero.querySelector('.learn-hero__title');
    const subtitle = hero.querySelector('.learn-hero__subtitle');
    const filters = hero.querySelector('.learn-hero__filters');

    // Create master timeline for hero
    const heroTimeline = gsap.timeline({
      defaults: {
        ease: config.defaultEase,
        duration: config.defaultDuration,
      },
    });

    // Animate brand
    if (brand) {
      heroTimeline.to(brand, {
        opacity: 1,
        y: 0,
        duration: 0.6,
      });
    }

    // Animate title
    if (title) {
      heroTimeline.to(
        title,
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
        },
        '-=0.3'
      );
    }

    // Animate subtitle
    if (subtitle) {
      heroTimeline.to(
        subtitle,
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
        },
        '-=0.5'
      );
    }

    // Animate filters with stagger
    if (filters) {
      const filterButtons = filters.querySelectorAll('.learn-filter');
      if (filterButtons.length > 0) {
        heroTimeline.to(
          filters,
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
          },
          '-=0.4'
        );

        heroTimeline.to(
          filterButtons,
          {
            opacity: 1,
            scale: 1,
            stagger: 0.08,
            duration: 0.4,
            ease: 'back.out(1.7)',
            onStart: () => {
              gsap.set(filterButtons, { opacity: 0, scale: 0.8 });
            },
          },
          '-=0.4'
        );
      }
    }

    animations.timelines.push(heroTimeline);
  }

  /**
   * Featured Post Animation
   * Slide in with parallax image
   */
  function animateFeaturedPost() {
    const featured = document.querySelector('.learn-featured__card');
    if (!featured) return;

    const image = featured.querySelector('.learn-featured__image img');

    // Create timeline
    const featuredTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: featured,
        start: config.scrollStart,
        end: config.scrollEnd,
        toggleActions: 'play none none reverse',
      },
    });

    // Animate card entrance
    featuredTimeline.to(featured, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: config.defaultEase,
    });

    // Add subtle parallax to image
    if (image) {
      gsap.to(image, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: featured,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    animations.timelines.push(featuredTimeline);
  }

  /**
   * Post Grid Animation
   * Staggered reveal based on grid size
   */
  function animatePostGrid() {
    const grid = document.querySelector('.learn-grid__posts');
    if (!grid) return;

    const posts = grid.querySelectorAll('.learn-post');
    if (posts.length === 0) return;

    // Get grid count for adaptive stagger
    const gridCount = grid.getAttribute('data-count') || posts.length;
    const isLargeGrid = parseInt(gridCount) > 6;

    // Animate grid header if exists
    const gridHeader = document.querySelector('.learn-grid__header');
    if (gridHeader) {
      gsap.to(gridHeader, {
        opacity: 1,
        y: 0,
        duration: config.defaultDuration,
        ease: config.defaultEase,
        scrollTrigger: {
          trigger: gridHeader,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });
    }

    // Animate posts with stagger
    posts.forEach((post, index) => {
      const image = post.querySelector('.learn-post__image img');

      // Create timeline for each post
      const postTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: post,
          start: 'top 85%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse',
        },
      });

      // Card entrance
      postTimeline.to(post, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: config.defaultEase,
        delay: isLargeGrid ? 0 : index * 0.1, // Reduced delay for large grids
      });

      // Subtle parallax for images
      if (image) {
        gsap.to(image, {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: post,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      animations.timelines.push(postTimeline);
    });
  }

  /**
   * Newsletter Section Animation
   */
  function animateNewsletter() {
    const newsletter = document.querySelector('.learn-newsletter__card');
    if (!newsletter) return;

    const icon = newsletter.querySelector('.learn-newsletter__icon');
    const form = newsletter.querySelector('.learn-newsletter__form');

    const newsletterTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: newsletter,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
      },
    });

    // Animate card
    newsletterTimeline.to(newsletter, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: config.defaultEase,
    });

    // Animate icon with bounce
    if (icon) {
      newsletterTimeline.from(
        icon,
        {
          scale: 0,
          rotation: -180,
          duration: 0.6,
          ease: 'back.out(1.7)',
        },
        '-=0.5'
      );
    }

    // Animate form elements
    if (form) {
      const formElements = form.querySelectorAll('input, button');
      newsletterTimeline.from(
        formElements,
        {
          opacity: 0,
          y: 20,
          stagger: 0.1,
          duration: 0.5,
          ease: config.defaultEase,
        },
        '-=0.4'
      );
    }

    animations.timelines.push(newsletterTimeline);
  }

  /**
   * Parallax Effects
   * Subtle background parallax for depth
   */
  function setupParallaxEffects() {
    // Hero background parallax
    const heroBackground = document.querySelector('.learn-hero::before');
    if (heroBackground) {
      gsap.to('.learn-hero::before', {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: '.learn-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }
  }

  /**
   * Hover Animations
   * Add micro-interactions to cards
   */
  function setupHoverAnimations() {
    // Featured post hover
    const featured = document.querySelector('.learn-featured__card');
    if (featured) {
      const featuredImage = featured.querySelector(
        '.learn-featured__image img'
      );

      featured.addEventListener('mouseenter', () => {
        gsap.to(featuredImage, {
          scale: 1.05,
          duration: 0.6,
          ease: 'power2.out',
        });
      });

      featured.addEventListener('mouseleave', () => {
        gsap.to(featuredImage, {
          scale: 1,
          duration: 0.6,
          ease: 'power2.out',
        });
      });
    }

    // Post cards hover
    const posts = document.querySelectorAll('.learn-post');
    posts.forEach((post) => {
      const image = post.querySelector('.learn-post__image img');

      post.addEventListener('mouseenter', () => {
        gsap.to(image, {
          scale: 1.08,
          duration: 0.6,
          ease: 'power2.out',
        });
      });

      post.addEventListener('mouseleave', () => {
        gsap.to(image, {
          scale: 1,
          duration: 0.6,
          ease: 'power2.out',
        });
      });
    });
  }

  /**
   * Filter Animation
   * Smooth transition when filtering posts
   */
  function animateFilterTransition(newPosts) {
    if (!newPosts || newPosts.length === 0) return;

    // Fade out current posts
    const currentPosts = document.querySelectorAll('.learn-post');
    const fadeOutTimeline = gsap.timeline();

    fadeOutTimeline.to(currentPosts, {
      opacity: 0,
      y: -20,
      stagger: 0.05,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        // After fade out, fade in new posts
        gsap.to(newPosts, {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 0.5,
          ease: config.defaultEase,
        });

        // Refresh ScrollTrigger
        ScrollTrigger.refresh();
      },
    });
  }

  /**
   * Cleanup function
   * Kill all animations and scroll triggers
   */
  function cleanup() {
    // Kill all timelines
    animations.timelines.forEach((timeline) => {
      if (timeline && timeline.kill) {
        timeline.kill();
      }
    });

    // Kill all scroll triggers
    ScrollTrigger.getAll().forEach((trigger) => {
      trigger.kill();
    });

    // Clear arrays
    animations.timelines = [];
    animations.scrollTriggers = [];
  }

  /**
   * Reinitialize animations
   * Useful for dynamic content loading
   */
  function reinit() {
    cleanup();
    ScrollTrigger.refresh();
    initAnimations();
  }

  /**
   * Public API
   */
  window.LearnAnimations = {
    init: init,
    cleanup: cleanup,
    reinit: reinit,
    animateFilterTransition: animateFilterTransition,
  };

  // Auto-initialize
  init();

  // Cleanup on page unload
  window.addEventListener('beforeunload', cleanup);

  // Re-initialize on window resize (debounced)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);
  });
})();

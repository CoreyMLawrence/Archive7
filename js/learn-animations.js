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
   * Apple Liquid Glass Effect Enhancement
   * Adds subtle shimmer and glow effects on interaction
   */
  function initLiquidGlassEffects() {
    // Target all glass elements
    const glassElements = document.querySelectorAll(
      '.learn-post__cta, .learn-post__category, .learn-post__date, .learn-post__reading-time'
    );

    glassElements.forEach((element) => {
      // Track mouse position for shimmer effect
      element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate percentage position
        const xPercent = (x / rect.width) * 100;
        const yPercent = (y / rect.height) * 100;

        // Create subtle gradient shift based on mouse position
        element.style.setProperty('--mouse-x', `${xPercent}%`);
        element.style.setProperty('--mouse-y', `${yPercent}%`);
      });

      // Reset on mouse leave
      element.addEventListener('mouseleave', () => {
        element.style.removeProperty('--mouse-x');
        element.style.removeProperty('--mouse-y');
      });

      // Add shimmer effect on hover
      element.addEventListener('mouseenter', function () {
        gsap.to(this, {
          '--shimmer-opacity': 1,
          duration: 0.3,
          ease: 'power2.out',
        });
      });

      element.addEventListener('mouseleave', function () {
        gsap.to(this, {
          '--shimmer-opacity': 0,
          duration: 0.3,
          ease: 'power2.in',
        });
      });
    });

    // Add shimmer animation to CTAs
    const ctaButtons = document.querySelectorAll('.learn-post__cta');
    ctaButtons.forEach((cta) => {
      // Create a subtle pulsing effect
      gsap.to(cta, {
        '--pulse': '1.02',
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        paused: false,
      });
    });
  }

  /**
   * Make entire post cards clickable
   */
  function initClickableCards() {
    const postCards = document.querySelectorAll('.learn-post');

    postCards.forEach((card) => {
      card.addEventListener('click', (e) => {
        // Don't trigger if clicking on a link or button
        if (e.target.tagName === 'A' || e.target.closest('a')) {
          return;
        }

        // Find the main post link
        const postLink = card.querySelector(
          '.learn-post__title a, .learn-post__cta'
        );
        if (postLink) {
          postLink.click();
        }
      });
    });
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
    initLiquidGlassEffects(); // Add liquid glass effects
    initClickableCards(); // Make cards clickable

    // Refresh ScrollTrigger after all animations are set up
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }

  /**
   * Hero Section Animation
   * Entrance animation with staggered elements
   * Enhanced with Apple iOS-style graceful animations
   */
  function animateHero() {
    const hero = document.querySelector('.learn-hero');
    if (!hero) return;

    const brand = hero.querySelector('.learn-hero__brand');
    const title = hero.querySelector('.learn-hero__title');
    const subtitle = hero.querySelector('.learn-hero__subtitle');
    const filters = hero.querySelector('.learn-hero__filters');
    const scrollIndicator = hero.querySelector('.learn-hero__scroll-indicator');
    const video = hero.querySelector('.learn-hero__video');

    // Play video once on load with 800ms delay
    if (video) {
      video.addEventListener('loadedmetadata', () => {
        setTimeout(() => {
          video
            .play()
            .then(() => {
              video.classList.add('playing');
              // Add class to hero to trigger border animation
              hero.classList.add('video-playing');
            })
            .catch((error) => {
              console.warn('Video autoplay failed:', error);
            });
        }, 800);
      });
      // Remove loop attribute - play only once
      video.removeAttribute('loop');
    }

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

    // Animate title with Apple iOS graceful blur-to-focus effect
    if (title) {
      heroTimeline.to(
        title,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: 'power4.out', // More graceful easing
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
          onComplete: () => {
            // Trigger shimmer effect after subtitle animates in
            gsap.to(subtitle, {
              '--shimmer-delay': '0s',
              duration: 0,
              onComplete: () => {
                // Animate the ::after pseudo-element shimmer
                gsap.fromTo(
                  subtitle,
                  {
                    '--shimmer-progress': '0%',
                  },
                  {
                    '--shimmer-progress': '200%',
                    duration: 2.5,
                    delay: 0.5,
                    ease: 'power2.inOut',
                    onStart: () => {
                      // Trigger CSS animation
                      const afterElement = subtitle;
                      afterElement.style.setProperty('--shimmer-active', '1');
                      setTimeout(() => {
                        afterElement.style.setProperty('--shimmer-active', '0');
                      }, 2500);
                    },
                  }
                );
              },
            });
          },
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

    // Animate scroll indicator as final step
    if (scrollIndicator) {
      // Set initial state
      gsap.set(scrollIndicator, { opacity: 0, y: 20 });

      heroTimeline.to(
        scrollIndicator,
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          onComplete: () => {
            scrollIndicator.classList.add('visible');
          },
        },
        '-=0.2'
      );

      // Hide on scroll past the hero
      let hasScrolled = false;
      const hideIndicator = () => {
        if (!hasScrolled && window.scrollY > 50) {
          hasScrolled = true;
          gsap.to(scrollIndicator, {
            opacity: 0,
            duration: 0.4,
            onComplete: () => {
              scrollIndicator.classList.add('hidden');
            },
          });
          window.removeEventListener('scroll', hideIndicator);
        }
      };
      window.addEventListener('scroll', hideIndicator);

      // Click handler to scroll to featured section
      scrollIndicator.addEventListener('click', () => {
        const featuredSection = document.querySelector('.learn-featured');
        if (featuredSection) {
          hasScrolled = true;
          gsap.to(scrollIndicator, {
            opacity: 0,
            duration: 0.4,
            onComplete: () => {
              scrollIndicator.classList.add('hidden');
            },
          });

          // Smooth scroll to featured section
          featuredSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      });
    }

    animations.timelines.push(heroTimeline);
  }

  /**
   * Featured Post Animation
   * Slide in with pronounced parallax image
   */
  function animateFeaturedPost() {
    const featured = document.querySelector('.learn-featured__card');
    if (!featured) return;

    const image = featured.querySelector('.learn-featured__image img');
    const scrollIndicator = document.querySelector(
      '.learn-hero__scroll-indicator'
    );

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

    // Hide scroll indicator when featured post is visible
    if (scrollIndicator) {
      featuredTimeline.to(
        scrollIndicator,
        {
          opacity: 0,
          duration: 0.4,
          onComplete: () => {
            scrollIndicator.classList.add('hidden');
          },
          onReverseComplete: () => {
            scrollIndicator.classList.remove('hidden');
            scrollIndicator.classList.add('visible');
          },
        },
        0
      ); // Start at the beginning of the timeline
    }

    // More pronounced parallax to image
    if (image) {
      gsap.to(image, {
        yPercent: -10, // More pronounced parallax
        ease: 'none',
        scrollTrigger: {
          trigger: featured,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5, // Smoother scrubbing
        },
      });
    }

    animations.timelines.push(featuredTimeline);
  }

  /**
   * Post Grid Animation
   * Parallax images only - no slide-up animations
   */
  function animatePostGrid() {
    const grid = document.querySelector('.learn-grid__posts');
    if (!grid) return;

    const posts = grid.querySelectorAll('.learn-post');
    if (posts.length === 0) return;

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

    // Pronounced parallax for images only
    posts.forEach((post) => {
      const image = post.querySelector('.learn-post__image img');

      // Pronounced parallax effect with smooth scrubbing
      if (image) {
        gsap.to(image, {
          yPercent: -10, // More pronounced parallax movement
          ease: 'none',
          scrollTrigger: {
            trigger: post,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5, // Smoother, more controlled scrubbing
          },
        });
      }
    });
  }

  /**
   * Newsletter Section Animation with Video Background
   */
  function animateNewsletter() {
    const newsletter = document.querySelector('.learn-newsletter__card');
    if (!newsletter) return;

    const icon = newsletter.querySelector('.learn-newsletter__icon');
    const form = newsletter.querySelector('.learn-newsletter__form');
    const video = newsletter.querySelector('.learn-newsletter__video');

    const newsletterTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: newsletter,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
        onEnter: () => {
          // Play video once when entering viewport
          if (video && !video.classList.contains('played')) {
            video.classList.add('playing');
            video.play().catch((error) => {
              console.log('Video autoplay prevented:', error);
            });
            video.classList.add('played');

            // Fade in video smoothly
            gsap.to(video, {
              opacity: 1,
              duration: 1.5,
              ease: 'power2.inOut',
            });
          }
        },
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
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.learn-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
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
   * Refresh ScrollTriggers
   * Call this whenever page content/layout changes dynamically
   */
  function refreshScrollTriggers() {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }

  /**
   * Public API
   */
  window.LearnAnimations = {
    init: init,
    cleanup: cleanup,
    reinit: reinit,
    animateFilterTransition: animateFilterTransition,
    refreshScrollTriggers: refreshScrollTriggers,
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

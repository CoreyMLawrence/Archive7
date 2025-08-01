/**
 * Global GSAP Configuration and Performance Optimizations
 * This file sets up GSAP with optimal performance settings
 */

// Global GSAP configuration - must be set before any GSAP usage
if (typeof gsap !== 'undefined') {
  // Configure GSAP for optimal performance
  gsap.config({
    force3D: true, // Force GPU acceleration
    autoSleep: 60, // Optimize CPU usage
    nullTargetWarn: false, // Reduce console warnings
    trialWarn: false, // Disable trial warnings
  });

  // Register plugins if available
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  // Wait 1 second before starting the hero animation
  // Use requestAnimationFrame to ensure smooth execution
  requestAnimationFrame(() => {
    setTimeout(() => {
      animateHero();
      fadeInHeader();
      setupHeadingAnimations(); // New function for h2 animations
    }, 300);
  });

  function animateHero() {
    // Create a timeline for the hero animation with smoother defaults
    const heroTl = gsap.timeline();

    // Set initial states for premium animation flow
    gsap.set('.hero h1 .word-1, .hero h1 .word-2, .hero h1 .word-3', {
      opacity: 0,
      y: 40,
      rotationY: 15,
      transformOrigin: 'left center',
    });

    gsap.set('.hero h1 .word-4', {
      opacity: 0,
      y: 45,
      scale: 0.95,
      transformOrigin: 'left center',
    });

    // Set initial states for corner elements
    gsap.set('.hero-corner', {
      opacity: 0,
      scale: 0.6,
    });

    // Set initial states for the blockquote bar and subheading
    gsap.set('.hero-subheading', {
      opacity: 0,
      y: 30,
    });

    gsap.set('.hero-subheading-bar', {
      opacity: 0,
      scaleY: 0,
      transformOrigin: 'top',
    });

    // Set initial states for hero buttons
    gsap.set('.hero-btn-primary, .hero-btn-secondary', {
      opacity: 0,
      y: 30,
    });

    // Set initial state for desktop header inner container
    var desktopHeader = document.querySelector('.desktop-header .container');
    if (desktopHeader) {
      gsap.set(desktopHeader, { opacity: 0 });
    }

    // Create a fluid animation sequence with more dynamic movement
    heroTl
      // First word with a slight 3D rotation for depth
      .to('.hero h1 .word-1', {
        opacity: 1,
        y: 0,
        rotationY: 0,
        duration: 0.9,
        ease: 'power3.out',
      })

      // Second word with a slight delay and overlapping animation
      .to(
        '.hero h1 .word-2',
        {
          opacity: 1,
          y: 0,
          rotationY: 0,
          duration: 0.9,
          ease: 'power3.out',
        },
        '-=0.7'
      )

      // Third word continues the fluid sequence
      .to(
        '.hero h1 .word-3',
        {
          opacity: 1,
          y: 0,
          rotationY: 0,
          duration: 0.9,
          ease: 'power3.out',
        },
        '-=0.7'
      )

      // Smooth premium animation for gradient text
      .to(
        '.hero h1 .word-4',
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1.2,
          ease: 'power3.out',
        },
        '-=0.5'
      )

      // Animate the corner elements with a staggered reveal
      .to(
        '.hero-corner',
        {
          opacity: 0.7,
          scale: 1,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.15,
        },
        '-=0.7'
      )

      // Animate the blockquote bar and subheading simultaneously
      .to(
        '.hero-subheading-bar',
        {
          opacity: 1,
          scaleY: 1,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.3'
      )

      // Animate subheading at the same time as the bar
      .to(
        '.hero-subheading',
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
        },
        '<' // '<' ensures this animation starts at the same time as the previous one
      )

      // Animate the CTA buttons with stagger
      .to(
        '.hero-btn-primary, .hero-btn-secondary',
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          stagger: 0.2,
        },
        '-=0.5'
      );

    // Use playbackRate for a subtle effect instead of scaling the video
    const heroVideo = document.getElementById('heroVideo');

    // Only apply if video is valid and loaded
    if (heroVideo && heroVideo.readyState >= 2) {
      // Alternately adjust playback rate for subtle movement effect
      // This is much more efficient than scaling with CSS
      gsap
        .timeline({ repeat: -1, yoyo: true })
        .to(heroVideo, {
          playbackRate: 1.1,
          duration: 5,
          ease: 'none',
        })
        .to(heroVideo, {
          playbackRate: 0.9,
          duration: 5,
          ease: 'none',
        });
    }
  }

  // New function to animate all h2 elements with scroll trigger
  function setupHeadingAnimations() {
    // Select all h2 elements except those in modals
    const headings = gsap.utils.toArray('h2:not(.property-modal-title h2)');

    // Create animation for each heading
    headings.forEach((heading) => {
      gsap.fromTo(
        heading,
        {
          opacity: 0,
          y: 50, // Start 50px below final position
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 70%', // Start animation when top of heading reaches 90% of viewport height
            end: 'bottom center',
            toggleActions: 'play none none reverse',
            markers: false, // Set to true for debugging
          },
        }
      );
    });
  }
  // check y offset
  let atTop = window.scrollY < 100;

  function fadeInHeader() {
    let desktopHeader = document.querySelector('header .container');
    if (desktopHeader) {
      gsap.to(desktopHeader, {
        delay: atTop ? 1.5 : 0,
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      });
    }
  }

  // construction-inspired construction section animations
  initializeConstructionAnimations();

  function initializeConstructionAnimations() {
    // Skip if GSAP isn't available or the element doesn't exist
    if (!window.gsap || !document.querySelector('#service-construction'))
      return;

    // Create a timeline for the construction section animations
    const constructionTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#service-construction',
        start: 'top 70%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse',
      },
    });

    // Set initial states for panel and decorative elements
    gsap.set('.construction-main-panel', {
      opacity: 0,
      y: 40,
      rotationX: 3,
    });

    gsap.set('.construction-blur-circle', {
      scale: 0.5,
      opacity: 0,
    });

    gsap.set('.construction-accent-line', {
      width: 0,
      opacity: 0,
    });

    // Set initial states for content elements - more subtle approach
    gsap.set('.construction-content .service-tag', {
      opacity: 0,
      y: 20,
    });

    gsap.set('.construction-content .service-title', {
      opacity: 0,
      y: 25,
    });

    gsap.set('.construction-content .service-description', {
      opacity: 0,
      y: 30,
    });

    // Main panel reveal with slight 3D effect - smooth iOS-style animation
    constructionTl
      // Panel animation with subtle 3D perspective
      .to('.construction-main-panel', {
        opacity: 1,
        y: 0,
        rotationX: 0,
        duration: 1.2,
        ease: 'power2.out',
      })

      // Tag animation with smooth fade and slide
      .to(
        '.construction-content .service-tag',
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.8'
      )

      // Title animation with slight delay
      .to(
        '.construction-content .service-title',
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.6'
      )

      // Description paragraph with slight delay for reading flow
      .to(
        '.construction-content .service-description',
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.5'
      )

      // Decorative elements - blur circle fades in
      .to(
        '.construction-blur-circle',
        {
          scale: 1,
          opacity: 0.7,
          duration: 1.2,
          ease: 'power2.out',
        },
        '-=1.2'
      )

      // Accent line grows from left to right
      .to(
        '.construction-accent-line',
        {
          width: '100%',
          opacity: 0.6,
          duration: 1,
          ease: 'power2.inOut',
        },
        '-=1'
      );

    // Add subtle floating animation to the blur circle
    gsap.to('.construction-blur-circle', {
      x: 30,
      y: 20,
      duration: 8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    // Add subtle hover effect to the entire panel
    const constructionPanel = document.querySelector(
      '.construction-main-panel'
    );
    if (constructionPanel) {
      constructionPanel.addEventListener('mouseenter', () => {
        gsap.to('.construction-main-panel', {
          scale: 1.01,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
          duration: 0.5,
          ease: 'power2.out',
        });
      });

      constructionPanel.addEventListener('mouseleave', () => {
        gsap.to('.construction-main-panel', {
          scale: 1,
          boxShadow:
            '0 15px 35px rgba(0, 0, 0, 0.2), 0 5px 15px rgba(0, 0, 0, 0.1)',
          duration: 0.5,
          ease: 'power2.out',
        });
      });
    }
  }
});

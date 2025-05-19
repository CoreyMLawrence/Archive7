document.addEventListener('DOMContentLoaded', function () {
  // Global ScrollTrigger configuration
  ScrollTrigger.config({
    toggleActions: 'play none reverse none',
  });

  // Initialize service animations
  initServiceAnimations();

  function initServiceAnimations() {
    const serviceItems = {
      card: document.querySelector('.service-item-card'),
      immersive: document.querySelector('.service-item-immersive'),
      split: document.querySelector('.service-item-split'),
      spotlight: document.querySelector('.service-item-spotlight'),
      fade: document.querySelector('.service-item-fade'),
      metrics: document.querySelector('.service-item-metrics'),
      gallery: document.querySelector('.service-item-gallery'),
      spotlightDevelopment: document.getElementById('service-development'),
      spotlightLegal: document.querySelector('.service-item-spotlight-legal'),
      servicesGrid: document.querySelector('.services-grid-container'),
    };

    // Card Layout Animation
    if (serviceItems.card) {
      const tl = gsap.timeline({ paused: true });
      const content = serviceItems.card.querySelector('.service-content');
      const image = serviceItems.card.querySelector(
        '.service-image-placeholder, .service-image'
      );

      gsap.set([content.children, image], { opacity: 0, y: 30 });
      gsap.set(image, { x: 30, scale: 0.95 });

      tl.to(content.children, {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power2.out',
      }).to(
        image,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
        },
        0.3
      );

      ScrollTrigger.create({
        trigger: serviceItems.card,
        start: 'top 60%',
        animation: tl,
        toggleActions: 'play none none reverse',
      });
    }

    // Immersive Layout Animation - Site Selection
    if (serviceItems.immersive) {
      const tl = gsap.timeline({ paused: true });
      const bg = serviceItems.immersive.querySelector('.service-image-bg');
      const content = serviceItems.immersive.querySelector(
        '.service-content-floating'
      );
      const video = document.getElementById('site-selection-video');
      // Add selectors for badge and title
      const badge = serviceItems.immersive.querySelector('.service-tag');
      const title = serviceItems.immersive.querySelector('.service-title');

      // Function to reset and play video from beginning
      const resetAndPlayVideo = () => {
        if (video) {
          video.currentTime = 0;
          video.play().catch(err => console.log("Video play prevented:", err));
        }
      };
      
      // Function to pause and reset video
      const resetVideo = () => {
        if (video) {
          video.pause();
          video.currentTime = 0;
        }
      };

      // Initial states
      gsap.set([badge, title], { opacity: 0, y: -30 });
      gsap.set(bg, { opacity: 0, scale: 1.05 });
      gsap.set(content, {
        opacity: 0,
        y: 50,
        boxShadow: '0 0px 0px rgba(0, 0, 0, 0)',
      });

      // Define the animation sequence
      tl.to([badge, title], {
        opacity: 1,
        y: 0,
        stagger: 0.15,
        duration: 0.9,
        ease: 'power3.out',
      })
        .to(
          bg,
          {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: 'power2.out',
            onStart: resetAndPlayVideo, // Reset and play whenever this animation starts
          },
          '-=0.4'
        )
        .to(content, {
          opacity: 1,
          y: 0,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
          duration: 1,
          ease: 'power3.out',
        });

      ScrollTrigger.create({
        trigger: serviceItems.immersive,
        start: 'top 60%', // Start slightly earlier to ensure video has time to play
        animation: tl,
        toggleActions: 'play none none reverse',
        onEnter: resetAndPlayVideo, // Reset and play when entering section
        onEnterBack: resetAndPlayVideo, // Reset and play when entering from below
        onLeave: resetVideo, // Reset when scrolling past
        onLeaveBack: resetVideo // Reset when scrolling back up past section
      });
    }

    // Premium Construction Section Animation
    const constructionSection = document.querySelector('#service-construction');
    if (constructionSection) {
      const tlConstruction = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
      });

      // Get elements
      const header = constructionSection.querySelector(
        '.service-content-header'
      );
      const container = constructionSection.querySelector(
        '.construction-premium-container'
      );
      const image = constructionSection.querySelector('.construction-image');
      const textContainer = constructionSection.querySelector(
        '.construction-text-container'
      );
      const gradient = constructionSection.querySelector(
        '.construction-gradient'
      );
      const title = constructionSection.querySelector('.service-title');
      const tag = constructionSection.querySelector('.service-tag');

      // Set initial states
      gsap.set([tag, title], { opacity: 0, y: 20 });
      gsap.set(container, { opacity: 0, y: 40, scale: 0.97 });
      gsap.set(image, { scale: 1.15 });
      gsap.set(gradient, { opacity: 0 });
      gsap.set(textContainer, { opacity: 0, y: 30 });

      // Create elegant animation sequence
      tlConstruction
        // 1. Fade in heading elements
        .to([tag, title], {
          opacity: 1,
          y: 0,
          stagger: 0.15,
          duration: 0.9,
          ease: 'power3.out',
        })
        // 2. Reveal container with subtle scale
        .to(
          container,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.2,
            ease: 'power3.out',
          },
          '-=0.3'
        )
        // 3. Zoom image to focus on the ground-breaking area
        .to(
          image,
          {
            scale: 1,
            duration: 2,
            ease: 'power1.inOut',
          },
          '-=0.9'
        )
        // 4. Fade in gradient overlay
        .to(
          gradient,
          {
            opacity: 1,
            duration: 1.5,
            ease: 'power1.inOut',
          },
          '-=1.7'
        )
        // 5. Reveal text container
        .to(
          textContainer,
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power2.out',
          },
          '-=1.3'
        );
      // Removed animations for corner elements and accent line

      // Create scroll trigger with threshold adjusted to match other sections
      ScrollTrigger.create({
        trigger: constructionSection,
        start: 'top 65%',
        animation: tlConstruction,
        toggleActions: 'play none none reverse',
      });
    }

    // Split Layout Animation
    if (serviceItems.split) {
      const tl = gsap.timeline({ paused: true });
      const content = serviceItems.split.querySelector('.service-content');
      const image = serviceItems.split.querySelector(
        '.service-image-placeholder, .service-image'
      );

      gsap.set(content.children, { opacity: 0, y: 30 });
      gsap.set(image, { opacity: 0, x: -30, scale: 0.95 });

      tl.to(content.children, {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power2.out',
      }).to(
        image,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 1,
          ease: 'power3.out',
        },
        0.2
      );

      ScrollTrigger.create({
        trigger: serviceItems.split,
        start: 'top 50%',
        animation: tl,
        toggleActions: 'play none none reverse',
      });
    }

    // Spotlight Layout Animation for Development Section
    if (serviceItems.spotlightDevelopment) {
      const tlDevelopment = gsap.timeline({ paused: true });
      const contentDevelopment =
        serviceItems.spotlightDevelopment.querySelector(
          '.service-content-centered'
        );
      // Add animation for the image collage elements too
      const collageMain =
        serviceItems.spotlightDevelopment.querySelector('.collage-main');
      const collageSide =
        serviceItems.spotlightDevelopment.querySelector('.collage-side');

      gsap.set(contentDevelopment.children, { opacity: 0, y: 30 });
      gsap.set(collageMain, { opacity: 0, x: -30 });
      gsap.set(collageSide, { opacity: 0, x: 30 });

      tlDevelopment
        .to(contentDevelopment.children, {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power2.out',
        })
        .to(
          [collageMain, collageSide],
          {
            opacity: 1,
            x: 0,
            stagger: 0.15,
            duration: 0.8,
            ease: 'back.out(1.2)',
          },
          '-=0.4'
        );

      ScrollTrigger.create({
        trigger: serviceItems.spotlightDevelopment,
        start: 'top 60%',
        animation: tlDevelopment,
        toggleActions: 'play none none reverse',
      });
    }

    // Spotlight Layout Animation for Legal Section
    if (serviceItems.spotlight) {
      const tlLegal = gsap.timeline({ paused: true });
      const contentLegal = document.querySelector(
        '#service-legal .service-content-centered'
      );

      ScrollTrigger.create({
        trigger: '#service-legal',
        start: 'top 50%',
        animation: tlLegal,
        toggleActions: 'play none none reverse',
      });
    }

    // Fade Layout Animation
    if (serviceItems.fade) {
      const tl = gsap.timeline({ paused: true });
      const backdrop = serviceItems.fade.querySelector(
        '.service-image-backdrop'
      );
      const content = serviceItems.fade.querySelector(
        '.service-content-overlay'
      );
      const contentElements = content.children;

      gsap.set(backdrop, { opacity: 0, scale: 1.05 });
      gsap.set(content, { opacity: 0, y: 30 });
      gsap.set(contentElements, { opacity: 0, y: 20 });

      tl.to(backdrop, {
        opacity: 1,
        scale: 1,
        duration: 1.2,
        ease: 'power2.out',
      })
        .to(
          content,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
          },
          0.4
        )
        .to(
          contentElements,
          {
            opacity: 1,
            y: 0,
            stagger: 0.12,
            duration: 0.6,
            ease: 'power2.out',
          },
          0.6
        );

      ScrollTrigger.create({
        trigger: serviceItems.fade,
        start: 'top 50%',
        animation: tl,
        toggleActions: 'play none none reverse',
      });
    }

    // Metrics Layout Animation
    if (serviceItems.metrics) {
      const tl = gsap.timeline({ paused: true });
      const content = serviceItems.metrics.querySelector(
        '.service-content-wide'
      );
      const metricBoxes = serviceItems.metrics.querySelectorAll('.metric-box');

      gsap.set(content.children, { opacity: 0, y: 30 });
      gsap.set(metricBoxes, { opacity: 0, y: 40, scale: 0.95 });

      tl.to(content.children, {
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power2.out',
      }).to(
        metricBoxes,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.15,
          duration: 0.8,
          ease: 'back.out(1.5)',
        },
        0.3
      );

      ScrollTrigger.create({
        trigger: serviceItems.metrics,
        start: 'top 50%',
        animation: tl,
        toggleActions: 'play none none reverse',
      });
    }

    // Premium Card Layout Animation for Asset Management
    const premiumCard = document.querySelector('.service-item-premium-card');
    if (premiumCard) {
      const tlPremium = gsap.timeline({ paused: true });
      const container = premiumCard.querySelector('.premium-card-container');
      const tag = premiumCard.querySelector('.service-tag');
      const title = premiumCard.querySelector('.service-title');
      const divider = premiumCard.querySelector('.premium-card-divider');
      const description = premiumCard.querySelector('.service-description');
      const corners = premiumCard.querySelectorAll('.premium-card-corner');
      const glow = premiumCard.querySelector('.premium-card-glow');
      const accent = premiumCard.querySelector('.premium-card-accent');

      // Set initial states
      gsap.set(container, { opacity: 0.4, y: 30, scale: 0.98 });
      gsap.set([tag, title, description], { opacity: 0, y: 20 });
      gsap.set(divider, { scaleX: 0, opacity: 0 });
      gsap.set(corners, { opacity: 0, scale: 0.5 });
      gsap.set(glow, { opacity: 0 });
      gsap.set(accent, { scaleX: 0, transformOrigin: 'center' });

      // Animation sequence
      tlPremium
        .to(container, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 1,
          ease: 'power2.out',
        })
        .to(
          [tag, title],
          {
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 0.7,
            ease: 'power3.out',
          },
          '-=0.4'
        )
        .to(
          divider,
          {
            scaleX: 1,
            opacity: 1,
            duration: 0.8,
            ease: 'power2.inOut',
          },
          '-=0.1'
        )
        .to(
          description,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
          },
          '-=0.5'
        )
        .to(
          corners,
          {
            opacity: 1,
            scale: 1,
            stagger: 0.08,
            duration: 0.7,
            ease: 'back.out(1.7)',
          },
          '-=0.6'
        )
        .to(
          accent,
          {
            scaleX: 1,
            duration: 1.2,
            ease: 'power3.inOut',
          },
          '-=0.8'
        )
        .to(
          glow,
          {
            opacity: 0.5,
            duration: 1.5,
            ease: 'power2.inOut',
          },
          '-=1'
        );

      // Setup ScrollTrigger
      ScrollTrigger.create({
        trigger: premiumCard,
        start: 'top 60%',
        animation: tlPremium,
        toggleActions: 'play none none reverse',
      });
    }

    // Services Grid Animation
    if (serviceItems.servicesGrid) {
      const tlGrid = gsap.timeline({ paused: true });
      const gridItems = document.querySelectorAll('.service-grid-item');
      const gridHeader = document.querySelector('.services-grid-header');
      const serviceTag = gridHeader?.querySelector('.service-tag-blue'); // Specifically target the blue service tag
      const otherHeaderElements = gridHeader
        ? Array.from(gridHeader.children).filter(
            (el) => !el.classList.contains('service-tag-blue')
          )
        : [];

      // Set initial states
      gsap.set(otherHeaderElements, { opacity: 0, y: 30 });
      gsap.set(gridItems, { opacity: 0, y: 40, scale: 0.98 });

      // Special iOS-style animation for the service tag
      if (serviceTag) {
        gsap.set(serviceTag, {
          opacity: 0,
          scale: 0,
          transformOrigin: 'left center',
        });

        tlGrid.to(serviceTag, {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.65,
          ease: 'back.out(1.7)',
          clearProps: 'rotation', // Clean up after animation
        });
      }

      // Animate the other header elements
      tlGrid.to(
        otherHeaderElements,
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.3'
      );

      // Then animate the grid items with a staggered effect
      tlGrid.to(
        gridItems,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: {
            each: 0.12,
            grid: [2, 2],
            from: 'center',
          },
          duration: 0.8,
          ease: 'power3.out',
        },
        '-=0.2'
      );

      ScrollTrigger.create({
        trigger: serviceItems.servicesGrid,
        start: 'top 80%',
        animation: tlGrid,
        toggleActions: 'play none none reverse',
      });
    }
  }
});

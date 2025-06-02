/**
 * Team Page JavaScript
 * Enhanced GSAP-powered circular arc carousel with 5 visible members
 */

document.addEventListener('DOMContentLoaded', function () {
  // Register GSAP plugins for smoother animations
  gsap.registerPlugin(ScrollTrigger);

  // Team member data - Would typically come from a CMS or API
  const teamMembers = [
    {
      id: 1,
      name: 'John Ashton',
      position: 'Founder & CEO',
      bio: 'With over 20 years of experience in commercial real estate development, John has overseen the successful completion of projects valued at over $500 million across healthcare, retail, and investment sectors.',
      photo: '<i class="fa-solid fa-user-tie"></i>', // Placeholder - replace with img tag for real photos
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 2,
      name: 'Sarah Martinez',
      position: 'Chief Operations Officer',
      bio: 'Sarah brings 15 years of operational leadership to Ashton Gray Development, with expertise in streamlining processes and maximizing efficiency across all aspects of real estate development and management.',
      photo: '<i class="fa-solid fa-user-gear"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 3,
      name: 'Michael Chen',
      position: 'Chief Financial Officer',
      bio: "Michael oversees all financial operations at Ashton Gray Development, bringing his background in investment banking and real estate finance to optimize the company's capital strategy and investment portfolio.",
      photo: '<i class="fa-solid fa-user-graduate"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 4,
      name: 'Alexandra Wilson',
      position: 'Director of Development',
      bio: 'Alexandra leads our development team with a focus on healthcare properties. With her architectural background and 12 years in commercial development, she delivers innovative solutions for complex projects.',
      photo: '<i class="fa-solid fa-user-pen"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 5,
      name: 'David Thompson',
      position: 'Director of Acquisitions',
      bio: 'David leads our strategic property acquisitions with expert market analysis and relationship building. His approach has secured prime locations that form the foundation of our most successful developments.',
      photo: '<i class="fa-solid fa-user-group"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 6,
      name: 'Olivia Reynolds',
      position: 'Director of Marketing',
      bio: 'Olivia crafts our brand story and oversees all marketing and communications initiatives. Her innovative strategies have established Ashton Gray as a recognized leader in commercial real estate development.',
      photo: '<i class="fa-solid fa-user-plus"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 7,
      name: 'Robert Jackson',
      position: 'Head of Legal Affairs',
      bio: 'Robert brings 18 years of real estate law experience to our team. His expertise in contracts, zoning regulations, and compliance issues ensures our projects proceed smoothly through all legal requirements.',
      photo: '<i class="fa-solid fa-user-shield"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 8,
      name: 'Emily Nakamura',
      position: 'Director of Client Relations',
      bio: 'Emily leads our client experience initiatives with a focus on building lasting partnerships. Her background in hospitality and real estate ensures our clients receive exceptional service throughout their journey with us.',
      photo: '<i class="fa-solid fa-user-check"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
  ];
  
  // Initialize team arc carousel
  initTeamArc();

  /**
   * Initialize the wide team arc display with exactly 5 members visible
   */
  function initTeamArc() {
    const arcContainer = document.querySelector('.arc-container');
    const membersContainer = document.querySelector('.team-members');
    const memberElements = document.querySelectorAll('.team-member');
    const prevButton = document.querySelector('.nav-button.prev');
    const nextButton = document.querySelector('.nav-button.next');
    const detailContainer = document.querySelector('.team-detail-container');
    
    // Current active member index
    let activeIndex = 0;
    const totalMembers = memberElements.length;
    
    // Calculate positions for the 5 visible members (-2, -1, 0, 1, 2)
    function calculateArcPositions() {
      // Calculate container width to determine spacing
      const containerWidth = arcContainer.offsetWidth;
      const arcHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--arc-height'));
      const memberSize = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--member-size'));
      
      // Position each member
      memberElements.forEach((member, i) => {
        // Calculate relative position to active member (-2, -1, 0, 1, 2)
        let relativePos = ((i - activeIndex) % totalMembers + totalMembers) % totalMembers;
        if (relativePos > Math.floor(totalMembers / 2)) {
          relativePos = relativePos - totalMembers;
        }
        
        // Only show 5 members at a time (-2 to +2)
        const isVisible = relativePos >= -2 && relativePos <= 2;
        
        if (isVisible) {
          member.classList.add('visible');
          
          // Calculate horizontal position with wider spacing
          // Outer positions (-2, 2) at 42% from center, middle positions (-1, 1) at 22% from center
          let xPercent;
          switch (relativePos) {
            case -2: // Far left
              xPercent = -42;
              break;
            case -1: // Middle left
              xPercent = -22;
              break;
            case 0:  // Center
              xPercent = 0;
              break;
            case 1:  // Middle right
              xPercent = 22;
              break;
            case 2:  // Far right
              xPercent = 42;
              break;
          }
          
          // Convert percentage to actual pixels
          const xPos = (containerWidth * xPercent) / 100;
          
          // Calculate vertical position using parabolic equation
          // Center is highest (negative y), sides are lower
          const normalizedPos = relativePos / 2;  // Maps -2,-1,0,1,2 to -1,-0.5,0,0.5,1
          const yPos = -arcHeight * (1 - Math.pow(normalizedPos, 2));
          
          // Scale factor based on position (center is largest)
          const scale = 1 - 0.15 * Math.abs(normalizedPos);
          
          // Opacity slightly decreases with distance from center
          const opacity = 1 - 0.2 * Math.abs(normalizedPos);
          
          // Apply position and styles with GSAP for smooth animation
          gsap.to(member, {
            x: xPos,
            y: yPos,
            scale: scale,
            opacity: opacity,
            duration: 0.5,
            ease: "power2.out",
            overwrite: "auto"
          });
          
          // Toggle active state
          member.classList.toggle('active', relativePos === 0);
          
        } else {
          // Hide members that are out of view
          member.classList.remove('visible', 'active');
          gsap.to(member, {
            opacity: 0,
            duration: 0.3,
            overwrite: "auto"
          });
        }
      });
      
      // Update member details
      updateMemberDetails(teamMembers[activeIndex]);
    }
    
    /**
     * Navigate to previous or next team member
     * @param {number} direction - Direction to navigate (-1 for previous, 1 for next)
     */
    function navigate(direction) {
      // Store old active index for animation reference
      const oldIndex = activeIndex;
      
      // Update the active index with proper wrap-around
      activeIndex = (activeIndex + direction + totalMembers) % totalMembers;
      
      // Calculate container dimensions and arc parameters
      const containerWidth = arcContainer.offsetWidth;
      const arcHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--arc-height'));
      
      if (direction === 1) { // Moving forward/right
        // Get the element exiting on the left (position -2)
        const exitingIdx = (oldIndex - 2 + totalMembers) % totalMembers;
        const exitingElement = memberElements[exitingIdx];
        
        // Get position data for -2 position (far left)
        const normalizedExitPos = -1; // -2 position normalized to -1
        const exitYBase = -arcHeight * (1 - Math.pow(normalizedExitPos, 2)); // Original y position
        const exitXBase = -(containerWidth * 0.42) / 100; // Original x position (42% left)
        
        // First make sure element is visible and at correct starting position
        exitingElement.classList.add('visible');
        gsap.set(exitingElement, {
          x: exitXBase,
          y: exitYBase,
          opacity: 0.6,
          scale: 0.85
        });
        
        // Animate exit - down and to the left off screen
        gsap.to(exitingElement, {
          x: exitXBase * 1.5, // Further left than starting position
          y: exitYBase * -1, // Down (negative since our y axis is inverted with negative = up)
          opacity: 0,
          scale: 0.7,
          duration: 0.5,
          ease: "power2.in",
          onComplete: () => {
            exitingElement.classList.remove('visible');
          }
        });
        
        // Get the element entering on the right (position +2)
        const enteringIdx = (activeIndex + 2) % totalMembers;
        const enteringElement = memberElements[enteringIdx];
        
        // Get position data for +2 position (far right)
        const normalizedEnterPos = 1; // +2 position normalized to +1
        const enterYBase = -arcHeight * (1 - Math.pow(normalizedEnterPos, 2)); // Final y position
        const enterXBase = (containerWidth * 0.42) / 100; // Final x position (42% right)
        
        // Position entering element off-screen right
        enteringElement.classList.add('visible');
        gsap.set(enteringElement, {
          x: containerWidth * 0.5, // Start off-screen to the right
          y: enterYBase * -1, // Start lower (negative = up, so -1 = down)
          opacity: 0,
          scale: 0.7
        });
        
        // Animate entrance - from right and moving up into position
        gsap.to(enteringElement, {
          x: enterXBase,
          y: enterYBase,
          opacity: 0.6,
          scale: 0.85,
          duration: 0.5,
          ease: "power2.out"
        });
      } 
      else { // Moving backward/left
        // Get the element exiting on the right (position +2)
        const exitingIdx = (oldIndex + 2) % totalMembers;
        const exitingElement = memberElements[exitingIdx];
        
        // Get position data for +2 position (far right)
        const normalizedExitPos = 1; // +2 position normalized to +1
        const exitYBase = -arcHeight * (1 - Math.pow(normalizedExitPos, 2)); // Original y position
        const exitXBase = (containerWidth * 0.42) / 100; // Original x position (42% right)
        
        // First make sure element is visible and at correct starting position
        exitingElement.classList.add('visible');
        gsap.set(exitingElement, {
          x: exitXBase,
          y: exitYBase,
          opacity: 0.6,
          scale: 0.85
        });
        
        // Animate exit - down and to the right off screen
        gsap.to(exitingElement, {
          x: exitXBase * 1.5, // Further right than starting position
          y: exitYBase * -1, // Down (negative since our y axis is inverted with negative = up)
          opacity: 0,
          scale: 0.7,
          duration: 0.5,
          ease: "power2.in",
          onComplete: () => {
            exitingElement.classList.remove('visible');
          }
        });
        
        // Get the element entering on the left (position -2)
        const enteringIdx = (activeIndex - 2 + totalMembers) % totalMembers;
        const enteringElement = memberElements[enteringIdx];
        
        // Get position data for -2 position (far left)
        const normalizedEnterPos = -1; // -2 position normalized to -1
        const enterYBase = -arcHeight * (1 - Math.pow(normalizedEnterPos, 2)); // Final y position
        const enterXBase = -(containerWidth * 0.42) / 100; // Final x position (42% left)
        
        // Position entering element off-screen left
        enteringElement.classList.add('visible');
        gsap.set(enteringElement, {
          x: -containerWidth * 0.5, // Start off-screen to the left
          y: enterYBase * -1, // Start lower (negative = up, so -1 = down)
          opacity: 0,
          scale: 0.7
        });
        
        // Animate entrance - from left and moving up into position
        gsap.to(enteringElement, {
          x: enterXBase,
          y: enterYBase,
          opacity: 0.6,
          scale: 0.85,
          duration: 0.5,
          ease: "power2.out"
        });
      }
      
      // Slight delay before updating all positions to ensure smooth transitions
      setTimeout(() => {
        calculateArcPositions();
      }, 50);
    }
    
    // Click events for navigation
    prevButton.addEventListener('click', () => navigate(-1));
    nextButton.addEventListener('click', () => navigate(1));
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') navigate(-1);
      if (e.key === 'ArrowRight') navigate(1);
    });
    
    // Click on a team member to make it active
    memberElements.forEach((member, index) => {
      member.addEventListener('click', () => {
        if (index !== activeIndex) {
          // Calculate shortest path to the clicked member
          let diff = index - activeIndex;
          if (Math.abs(diff) > totalMembers / 2) {
            diff = diff > 0 ? diff - totalMembers : diff + totalMembers;
          }
          
          // Navigate in the appropriate direction
          navigate(diff > 0 ? 1 : -1);
        }
      });
    });
    
    /**
     * Update member details with smooth animations
     * @param {Object} member - The team member data object
     */
    function updateMemberDetails(member) {
      const positionEl = detailContainer.querySelector('.member-position');
      const nameEl = detailContainer.querySelector('.member-name');
      const bioEl = detailContainer.querySelector('.member-bio');
      const socialEl = detailContainer.querySelector('.member-social');

      // Create animation timeline
      const contentTl = gsap.timeline();
      
      contentTl.to(
        detailContainer,
        {
          boxShadow: '0 15px 40px rgba(66, 133, 244, 0.25)',
          duration: 0.6,
          yoyo: true,
          repeat: 1,
        },
        0
      );
      
      contentTl.to([positionEl, nameEl, bioEl, socialEl], {
        opacity: 0, 
        y: 15, 
        duration: 0.3, 
        stagger: 0.05,
        onComplete: () => {
          positionEl.textContent = member.position;
          nameEl.textContent = member.name;
          bioEl.textContent = member.bio;
          
          let socialHTML = '';
          member.socialLinks.forEach((link) => {
            socialHTML += `<a href="${link.url}" class="social-link" aria-label="${link.platform}"><i class="${link.icon}"></i></a>`;
          });
          socialEl.innerHTML = socialHTML;
        },
      });
      
      contentTl.to([positionEl, nameEl, bioEl, socialEl], {
        opacity: 1, 
        y: 0, 
        duration: 0.5, 
        stagger: 0.1, 
        ease: 'power2.out',
      });
    }

    // Handle window resize to recalculate positions
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        calculateArcPositions();
      }, 200);
    });

    // Initialize positions
    calculateArcPositions();
  }

  // Initialize hero section animations
  initHeroAnimations();

  /**
   * Initialize hero section animations
   * Using GSAP for premium entrance effects
   */
  function initHeroAnimations() {
    const heroTl = gsap.timeline({
      delay: 0.5, // Wait for page load
    });
    gsap.set(['.team-hero .section-title', '.team-subtitle', '.hero-glow'], { autoAlpha: 0 });
    heroTl
      .fromTo('.team-hero .section-title', { y: 50 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' })
      .fromTo('.team-subtitle', { y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
      .fromTo('.hero-glow', { scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 1.5, ease: 'power2.out' }, '-=1.2');
  }

  // Initialize core values animations
  initCoreValuesAnimations();

  /**
   * Initialize core values section animations
   * Using GSAP ScrollTrigger for scroll-based reveals
   */
  function initCoreValuesAnimations() {
    gsap.from('.core-values-section .section-title', {
      opacity: 0, y: 50, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: '.core-values-section', start: 'top 70%', end: 'top 40%', toggleActions: 'play none none reverse' },
    });
    gsap.from('.value-card', {
      opacity: 0, y: 70, scale: 0.95, duration: 0.8, stagger: 0.15, ease: 'power3.out',
      scrollTrigger: { trigger: '.values-grid', start: 'top 80%', end: 'top 30%', toggleActions: 'play none none reverse' },
    });

    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach((card) => {
      const icon = card.querySelector('.value-icon');
      card.addEventListener('mouseenter', () => gsap.to(icon, { y: -8, scale: 1.1, duration: 0.4, ease: 'power2.out' }));
      card.addEventListener('mouseleave', () => gsap.to(icon, { y: 0, scale: 1, duration: 0.4, ease: 'power2.out' }));
    });
  }
});

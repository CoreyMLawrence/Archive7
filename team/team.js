/**
 * Team Page JavaScript
 * Enhanced GSAP-powered circular arc carousel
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
    const prevButton = document.querySelector('.nav-button.prev');
    const nextButton = document.querySelector('.nav-button.next');
    const detailContainer = document.querySelector('.team-detail-container');

    // Dynamically create team member elements based on teamMembers array
    createTeamMemberElements();

    // Get the dynamically created elements
    const memberElements = document.querySelectorAll('.team-member');
    
    // Current active member index
    let activeIndex = 0;
    const totalMembers = memberElements.length;

    /**
     * Dynamically create team member HTML elements
     */
    function createTeamMemberElements() {
      const membersContainer = document.querySelector('.team-members');
      membersContainer.innerHTML = ''; // Clear any existing content

      teamMembers.forEach((member, index) => {
        const memberElement = document.createElement('div');
        memberElement.className = 'team-member';
        memberElement.setAttribute('data-member-id', member.id);
        
        memberElement.innerHTML = `
          <div class="member-photo-container">
            <div class="member-photo-glow"></div>
            <div class="member-photo">
              ${member.photo}
            </div>
          </div>
        `;
        
        membersContainer.appendChild(memberElement);
      });
    }

    // Calculate positions for the 5 visible members (-2, -1, 0, 1, 2)
    function calculateArcPositions() {
      // Calculate container width to determine spacing
      const containerWidth = arcContainer.offsetWidth;
      const arcHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--arc-height'
        )
      );
      const memberSize = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--member-size'
        )
      );

      // Position each member
      memberElements.forEach((member, i) => {
        // Calculate relative position to active member (-2, -1, 0, 1, 2)
        let relativePos =
          (((i - activeIndex) % totalMembers) + totalMembers) % totalMembers;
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
            case 0: // Center
              xPercent = 0;
              break;
            case 1: // Middle right
              xPercent = 22;
              break;
            case 2: // Far right
              xPercent = 42;
              break;
          }

          // Convert percentage to actual pixels
          const xPos = (containerWidth * xPercent) / 100;

          // Calculate vertical position using parabolic equation
          // Center is highest (negative y), sides are lower
          const normalizedPos = relativePos / 2; // Maps -2,-1,0,1,2 to -1,-0.5,0,0.5,1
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
            ease: 'power2.out',
            overwrite: 'auto',
          });

          // Toggle active state
          member.classList.toggle('active', relativePos === 0);
        } else {
          // Hide members that are out of view
          member.classList.remove('visible', 'active');
          gsap.to(member, {
            opacity: 0,
            duration: 0.3,
            overwrite: 'auto',
          });
        }
      });

      // Update member details
      updateMemberDetails(teamMembers[activeIndex]);
    }

    // Track animation state to prevent overlapping animations
    let isAnimating = false;

    /**
     * Navigate to previous or next team member
     * @param {number} direction - Direction to navigate (-1 for previous, 1 for next)
     */
    function navigate(direction) {
      // Prevent overlapping animations
      if (isAnimating) return;
      isAnimating = true;

      // Store old active index for animation reference
      const oldIndex = activeIndex;

      // Update the active index with proper wrap-around
      activeIndex = (activeIndex + direction + totalMembers) % totalMembers;

      // Calculate container dimensions for positioning
      const containerWidth = arcContainer.offsetWidth;
      const arcHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue(
          '--arc-height'
        )
      );

      // Create arrays to hold all animations
      const allAnimations = [];

      // For each member element, calculate and apply its new position
      memberElements.forEach((member, i) => {
        // Calculate relative position to old active index
        let oldRelativePos =
          (((i - oldIndex) % totalMembers) + totalMembers) % totalMembers;
        if (oldRelativePos > Math.floor(totalMembers / 2)) {
          oldRelativePos = oldRelativePos - totalMembers;
        }

        // Calculate relative position to new active index
        let newRelativePos =
          (((i - activeIndex) % totalMembers) + totalMembers) % totalMembers;
        if (newRelativePos > Math.floor(totalMembers / 2)) {
          newRelativePos = newRelativePos - totalMembers;
        }

        // Check if element was visible before and/or will be visible after
        const wasVisible = oldRelativePos >= -2 && oldRelativePos <= 2;
        const willBeVisible = newRelativePos >= -2 && newRelativePos <= 2;

        // For elements entering the visible area (new appearance)
        if (!wasVisible && willBeVisible) {
          // Calculate position data for this element's new position
          const normalizedPos = newRelativePos / 2;
          const yPos = -arcHeight * (1 - Math.pow(normalizedPos, 2));

          // Determine x position
          let xPercent;
          switch (newRelativePos) {
            case -2:
              xPercent = -42;
              break;
            case -1:
              xPercent = -22;
              break;
            case 0:
              xPercent = 0;
              break;
            case 1:
              xPercent = 22;
              break;
            case 2:
              xPercent = 42;
              break;
          }
          const xPos = (containerWidth * xPercent) / 100;
          const scale = 1 - 0.15 * Math.abs(normalizedPos);
          const opacity = 1 - 0.2 * Math.abs(normalizedPos);

          // Determine entry side based on which side of the carousel this element will appear
          const entryOffsetX = newRelativePos < 0 ? -65 : 65;
          const offsetX = (containerWidth * entryOffsetX) / 100;

          // Calculate vertical position for the entry point (following arc pattern)
          const offsetNormalized = newRelativePos < 0 ? -1.5 : 1.5;
          const offsetY = -arcHeight * (1 - Math.pow(offsetNormalized, 2));

          // Set initial position and add to animations array
          member.classList.add('visible');
          gsap.set(member, {
            x: offsetX,
            y: offsetY,
            scale: 0.7,
            opacity: 0,
          });

          allAnimations.push(
            gsap.to(member, {
              x: xPos,
              y: yPos,
              scale: scale,
              opacity: opacity,
              duration: 0.5,
              ease: 'power2.out',
            })
          );
        }
        // For elements remaining visible but changing position
        else if (wasVisible && willBeVisible) {
          // Standard positioning for visible elements
          const normalizedPos = newRelativePos / 2;
          const yPos = -arcHeight * (1 - Math.pow(normalizedPos, 2));

          let xPercent;
          switch (newRelativePos) {
            case -2:
              xPercent = -42;
              break;
            case -1:
              xPercent = -22;
              break;
            case 0:
              xPercent = 0;
              break;
            case 1:
              xPercent = 22;
              break;
            case 2:
              xPercent = 42;
              break;
          }

          const xPos = (containerWidth * xPercent) / 100;
          const scale = 1 - 0.15 * Math.abs(normalizedPos);
          const opacity = 1 - 0.2 * Math.abs(normalizedPos);

          // Add to animations array
          allAnimations.push(
            gsap.to(member, {
              x: xPos,
              y: yPos,
              scale: scale,
              opacity: opacity,
              duration: 0.5,
              ease: 'power2.out',
            })
          );

          // Toggle active state
          member.classList.toggle('active', newRelativePos === 0);
        }
        // For elements exiting the visible area
        else if (wasVisible && !willBeVisible) {
          // Determine exit side based on current position
          const exitOffsetX = oldRelativePos < 0 ? -65 : 65;
          const offsetX = (containerWidth * exitOffsetX) / 100;

          // Calculate vertical position for the exit point (following arc pattern)
          const offsetNormalized = oldRelativePos < 0 ? -1.5 : 1.5;
          const offsetY = -arcHeight * (1 - Math.pow(offsetNormalized, 2));

          // Add to animations array - this will start at the same time as others
          allAnimations.push(
            gsap.to(member, {
              x: offsetX,
              y: offsetY,
              scale: 0.7,
              opacity: 0,
              duration: 0.5,
              ease: 'power2.in',
              onComplete: () => {
                member.classList.remove('visible', 'active');
              },
            })
          );
        }
      });

      // Start all animations simultaneously and handle completion
      if (allAnimations.length > 0) {
        // Set up completion callback when the first animation completes
        // (they all have the same duration so they'll complete together)
        allAnimations[0].eventCallback('onComplete', () => {
          prepareOffscreenElements();
          isAnimating = false;
        });
      } else {
        // No animations needed, just reset the flag
        setTimeout(() => {
          prepareOffscreenElements();
          isAnimating = false;
        }, 50);
      }

      // Update member details immediately
      updateMemberDetails(teamMembers[activeIndex]);

      /**
       * Prepare off-screen elements for the next navigation
       * This ensures elements are properly positioned for round-robin scrolling
       */
      function prepareOffscreenElements() {
        // Loop through all elements to find ones that will be needed next
        memberElements.forEach((member, i) => {
          // Calculate relative position to active index
          let relativePos =
            (((i - activeIndex) % totalMembers) + totalMembers) % totalMembers;
          if (relativePos > Math.floor(totalMembers / 2)) {
            relativePos = relativePos - totalMembers;
          }

          // Check if element is visible
          const isVisible = relativePos >= -2 && relativePos <= 2;

          // We only need to prepare elements that are just outside the visible range
          if (!isVisible) {
            // Only prepare elements that are one step outside the visible range
            if (relativePos === -3 || relativePos === 3) {
              // Hide but keep ready for animation
              member.classList.remove('visible', 'active');

              // Calculate position using the SAME formula as visible elements
              // Calculate horizontal position exactly like the visible ones
              let xPercent;
              switch (relativePos) {
                case -3:
                  xPercent = -62;
                  break; // One step beyond far left (-42)
                case 3:
                  xPercent = 62;
                  break; // One step beyond far right (42)
              }

              // Convert percentage to actual pixels
              const xPos = (containerWidth * xPercent) / 100;

              // Calculate vertical position using the same parabolic equation
              const normalizedPos = relativePos / 2; // Maps -3, 3 to -1.5, 1.5
              const yPos = -arcHeight * (1 - Math.pow(normalizedPos, 2));

              // Scale factor - same formula as visible elements
              const scale = 1 - 0.15 * Math.abs(normalizedPos);

              // Position them off-screen, ready for next animation
              gsap.set(member, {
                x: xPos,
                y: yPos,
                scale: scale,
                opacity: 0,
              });
            }
          }
        });
      }
    }

    // Click events for navigation
    prevButton.addEventListener('click', () => navigate(1));
    nextButton.addEventListener('click', () => navigate(-1));

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') navigate(1);
      if (e.key === 'ArrowRight') navigate(-1);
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
    gsap.set(['.team-hero .section-title', '.team-subtitle', '.hero-glow'], {
      autoAlpha: 0,
    });
    heroTl
      .fromTo(
        '.team-hero .section-title',
        { y: 50 },
        { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }
      )
      .fromTo(
        '.team-subtitle',
        { y: 30 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        '-=0.6'
      )
      .fromTo(
        '.hero-glow',
        { scale: 0.8 },
        { autoAlpha: 1, scale: 1, duration: 1.5, ease: 'power2.out' },
        '-=1.2'
      );
  }

  // Initialize core values animations
  initCoreValuesAnimations();

  /**
   * Initialize core values section animations
   * Using GSAP ScrollTrigger for scroll-based reveals
   */
  function initCoreValuesAnimations() {
    gsap.from('.core-values-section .section-title', {
      opacity: 0,
      y: 50,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.core-values-section',
        start: 'top 70%',
        end: 'top 40%',
        toggleActions: 'play none none reverse',
      },
    });
    gsap.from('.value-card', {
      opacity: 0,
      y: 70,
      scale: 0.95,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.values-grid',
        start: 'top 80%',
        end: 'top 30%',
        toggleActions: 'play none none reverse',
      },
    });

    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach((card) => {
      const icon = card.querySelector('.value-icon');
      card.addEventListener('mouseenter', () =>
        gsap.to(icon, { y: -8, scale: 1.1, duration: 0.4, ease: 'power2.out' })
      );
      card.addEventListener('mouseleave', () =>
        gsap.to(icon, { y: 0, scale: 1, duration: 0.4, ease: 'power2.out' })
      );
    });
  }
});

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
      name: 'Denver Green',
      position: 'CEO',
      bio: 'Denver Green has over 20 years of experience in the real estate development, construction, and energy industry. He has started, built, and sold several companies in the construction and energy space. Ashton Gray was founded in 2018 by Denver and his partner, Jason Nowell. Together they built and stabilized a medical-centric real estate portfolio in excess of $210M. Denver is a member of the Young Presidents Organization (YPO), currently enrolled in the executive M.B.A. program at Harvard Business School, a board member of Family I.D., and leads the legacy team at the OKC campus of Life Church.',
      photo: '<i class="fa-solid fa-user-tie"></i>', // Placeholder - replace with img tag for real photos
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 2,
      name: 'Jason Nowell',
      position: 'President',
      bio: 'Jason Nowell has over 25 years of experience in the construction, real estate development and energy industry. An entrepreneur at his core he has started, built, and sold several companies in the construction and energy sector. Starting from scratch at Ashton Gray, Jason, acting again in a President C.O.O. role, built and established a real estate development portfolio in excess of $210M. Jason holds a general contractor license in 17 states and serves as the chairman of the board for Family I.D.',
      photo: '<i class="fa-solid fa-user-gear"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 3,
      name: 'John Kilgallon',
      position: 'Chief Financial Officer',
      bio: 'John Kilgallon has more than 25 years of corporate finance, accounting and investment experience across various company sizes, industries and investment structures. John has an extensive track record in corporate expansions, private and public equity and debt capital financings, restructuring and financial reporting. John earned an MBA from Oklahoma City University and a BS in Finance from Oklahoma State University. John currently serves on the President Council for OSU – OKC',
      photo: '<i class="fa-solid fa-user-graduate"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 4,
      name: 'Brandon Cheney',
      position: 'Vice President of Construction',
      bio: 'Brandon Cheney has deep roots in the construction industry. He is the third generation in his family to choose construction as a career. Brandon began his career in 1997 as a laborer and recently celebrated 25 years in the industry. Brandon holds a degree from Oklahoma State University in Construction Management. He is a recipient of the American Society for Healthcare Engineering Construction Certificate Program. Brandon was a member of the City of Jones Small Business Group from 2017 – 2018. Brandon has three daughters who keep him busy with softball, gymnastics and enjoy all things outdoors especially rock crawling in their family Jeep.',
      photo: '<i class="fa-solid fa-user-pen"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 5,
      name: 'Ben Davis',
      position: 'Executive Vice President, Real Estate Development',
      bio: 'Prior to joining Ashton Gray, Ben spent the past decade as an attorney and partner with Hartzog Conger Cason, LLP, and Crowe & Dunlevy, PC. He is licensed in both Oklahoma and Texas. His extensive experience includes representing both private businesses and institutional lenders in all areas of real estate acquisition, finance, development, leasing, and sale of commercial properties, ranging from single-tenant projects up to multistate portfolios in excess of $500M. His experience also includes serving as transaction counsel to certain private equity firms in various mergers and acquisitions and the secured financing related thereto.',
      photo: '<i class="fa-solid fa-user-group"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 6,
      name: 'Jenna Adkins',
      position: 'Vice President, Real Estate Operations',
      bio: "Jenna Adkins has over 10 years of experience in land brokerage and development. Prior to joining Ashton Gray, she worked for a top land brokerage in Las Vegas and Southern California securing land for some of the country's largest home builders, private investors, and family offices.",
      photo: '<i class="fa-solid fa-user-plus"></i>',
      socialLinks: [
        { platform: 'linkedin', url: '#', icon: 'fab fa-linkedin-in' },
        { platform: 'email', url: '#', icon: 'far fa-envelope' },
      ],
    },
    {
      id: 7,
      name: 'Cassidy Hedrick, CPA',
      position: 'Director of Real Estate Accounting and Operations',
      bio: 'Cassidy Hedrick brings several years of experience working in assurance services at a top-rated accounting firm focused on healthcare. She has experience in both for-profit and governmental healthcare facilities around the nation. She has been a CPA since 2016 and is an active member in OSCPA, AICPA, and CFMA to stay involved and up-to-date in our ever-changing environment.',
      photo: '<i class="fa-solid fa-user-shield"></i>',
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

      // Update member details IMMEDIATELY - before any image animations
      updateMemberDetails(teamMembers[activeIndex]);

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

    // Smooth scroll wheel navigation with rate limiting - horizontal only
    let scrollTimeout;
    let lastScrollTime = 0;
    const scrollThreshold = 50; // Minimum scroll delta to trigger navigation
    const scrollCooldown = 300; // Minimum time between scroll navigations (ms)

    arcContainer.addEventListener(
      'wheel',
      (e) => {
        const currentTime = Date.now();
        const timeSinceLastScroll = currentTime - lastScrollTime;

        // Only process horizontal scroll
        const horizontalScroll = Math.abs(e.deltaX);
        const verticalScroll = Math.abs(e.deltaY);

        // If this is primarily a vertical scroll, let it behave normally
        if (verticalScroll > horizontalScroll) {
          return; // Don't prevent default, allow normal page scroll
        }

        // This is primarily horizontal scroll - handle it for navigation
        e.preventDefault(); // Prevent default horizontal scroll

        // Only process scroll if cooldown period has passed and scroll is significant enough
        if (timeSinceLastScroll < scrollCooldown || isAnimating) {
          return;
        }

        // Only trigger navigation if horizontal scroll delta exceeds threshold
        if (horizontalScroll > scrollThreshold) {
          lastScrollTime = currentTime;

          // Clear any existing timeout
          clearTimeout(scrollTimeout);

          // Add a small delay to make scrolling feel more controlled
          scrollTimeout = setTimeout(() => {
            if (e.deltaX > 0) {
              navigate(-1); // Scroll right = next member
            } else {
              navigate(1); // Scroll left = previous member
            }
          }, 50);
        }
      },
      { passive: false }
    );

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
     * Update member details with much faster, more responsive animations
     * @param {Object} member - The team member data object
     */
    function updateMemberDetails(member) {
      const positionEl = detailContainer.querySelector('.member-position');
      const nameEl = detailContainer.querySelector('.member-name');
      const bioEl = detailContainer.querySelector('.member-bio');
      const socialEl = detailContainer.querySelector('.member-social');

      // Much faster, more responsive animation with subtle premium effects
      const contentTl = gsap.timeline();

      // Quick fade out with subtle movement
      contentTl.to([positionEl, nameEl, bioEl, socialEl], {
        opacity: 0,
        y: 10, // Subtle upward movement
        duration: 0.15,
        ease: 'power2.out',
        onComplete: () => {
          // Update content immediately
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

      // Staggered fade in with subtle scale and movement for premium feel
      contentTl.fromTo(
        positionEl,
        { opacity: 0, y: 15, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(1.2)' }
      );

      contentTl.fromTo(
        nameEl,
        { opacity: 0, y: 20, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.1)' },
        '-=0.15'
      );

      contentTl.fromTo(
        bioEl,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
        '-=0.2'
      );

      contentTl.fromTo(
        socialEl,
        { opacity: 0, y: 10, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(1.3)' },
        '-=0.15'
      );

      // Add a subtle glow pulse to the container
      contentTl.to(
        detailContainer,
        {
          boxShadow: '0 20px 50px rgba(66, 133, 244, 0.2)',
          duration: 0.3,
          ease: 'power2.out',
        },
        '-=0.4'
      );

      contentTl.to(
        detailContainer,
        {
          boxShadow: '0 15px 40px rgba(0, 0, 0, 0.3)',
          duration: 0.4,
          ease: 'power2.out',
        },
        '-=0.1'
      );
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

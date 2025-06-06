/**
 * Team Page JavaScript
 * Enhanced GSAP-powered circular arc carousel
 */

document.addEventListener('DOMContentLoaded', function () {
  // Register GSAP plugins for smoother animations
  gsap.registerPlugin(ScrollTrigger);

  // Set initial states immediately to prevent FOUC
  gsap.set(
    [
      '.team-hero .section-title',
      '.team-subtitle',
      '.hero-glow',
      '.team-detail-container',
      '.team-detail-container .member-position',
      '.team-detail-container .member-name',
      '.team-detail-container .member-bio',
      '.core-values-section .section-title',
      '.value-card',
      '.team-cta-section .cta-title',
      '.team-cta-section .cta-subtitle',
      '.team-cta-section .cta-button',
    ],
    {
      opacity: 0,
      visibility: 'hidden',
    }
  );

  // Team members data with proper image paths
  const teamMembers = [
    {
      id: 1,
      name: 'Denver Green',
      position: 'CEO',
      image: './images/denver-green.webp',
      bio: 'With 20+ years in real estate and construction, Denver co-founded Ashton Gray in 2018, building a $210M+ medical portfolio. A Harvard Business School executive MBA student and YPO member, he leads with vision and serves on Family I.D. board while heading legacy initiatives at Life Church OKC.',
      photo: '<i class="fa-solid fa-user-tie"></i>', // Placeholder - replace with img tag for real photos
    },
    {
      name: 'Jason Nowell',
      position: 'President',
      image: './images/jason-nowell.webp',
      bio: 'A serial entrepreneur with 25+ years in construction and energy, Jason built Ashton Gray from the ground up, establishing a $210M+ real estate portfolio. Licensed as a general contractor in 17 states, he chairs Family I.D. board and brings operational excellence to every venture.',
      photo: '<i class="fa-solid fa-user-gear"></i>',
    },
    {
      id: 3,
      name: 'John Kilgallon',
      position: 'Chief Financial Officer',
      image: './images/john-kilgallon.webp',
      bio: 'John brings 25+ years of corporate finance expertise across diverse industries and investment structures. With deep experience in capital financing, restructuring, and financial reporting, he holds an MBA from OCU and BS from OSU, serving on the OSU-OKC President Council.',
      photo: '<i class="fa-solid fa-user-graduate"></i>',
    },
    {
      name: 'Brandon Cheney',
      position: 'Vice President of Construction',
      image: './images/brandon-cheney.webp',
      bio: 'A third-generation construction professional with 25+ years of experience, Brandon started as a laborer in 1997 and earned his OSU Construction Management degree. Certified in healthcare engineering, he balances industry leadership with family time, enjoying outdoor adventures with his three daughters.',
      photo: '<i class="fa-solid fa-user-pen"></i>',
    },
    {
      id: 5,
      name: 'Ben Davis',
      position: 'Executive Vice President, Real Estate Development',
      image: './images/ben-davis.webp',
      bio: 'Former attorney and partner at top law firms, Ben is licensed in Oklahoma and Texas with extensive experience in commercial real estate transactions. He has guided deals from single-tenant projects to $500M+ multistate portfolios, specializing in private equity and institutional lending.',
      photo: '<i class="fa-solid fa-user-group"></i>',
    },
    {
      name: 'Jenna Adkins',
      position: 'Vice President, Real Estate Operations',
      image: './images/jenna-adkins.webp',
      bio: 'With 10+ years in land brokerage and development, Jenna brings West Coast expertise to Ashton Gray. Her experience with top Las Vegas and Southern California brokerages includes securing prime land for major home builders, private investors, and family offices nationwide.',
      photo: '<i class="fa-solid fa-user-plus"></i>',
    },
    {
      id: 7,
      name: 'Cassidy Hedrick, CPA',
      position: 'Director of Real Estate Accounting and Operations',
      image: './images/cassidy-hedrick.webp',
      bio: 'A dedicated CPA since 2016, Cassidy specializes in healthcare assurance services with experience across for-profit and governmental facilities nationwide. Active in OSCPA, AICPA, and CFMA, she stays at the forefront of industry changes while ensuring operational excellence.',
      photo: '<i class="fa-solid fa-user-shield"></i>',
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
              <img src="${member.image}" alt="${member.name}">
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

          // Explicitly set visibility to visible
          gsap.set(member, { visibility: 'visible' });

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
          // Set opacity to 0 but keep visibility for GSAP
          gsap.set(member, {
            opacity: 0,
            visibility: 'visible', // Keep visible for animation purposes
          });
        }
      });

      // Make detail container visible first
      gsap.set(detailContainer, { visibility: 'visible' });
      gsap.to(detailContainer, { opacity: 1, duration: 0.5 });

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

          // Make sure to set visibility BEFORE starting animation
          member.classList.add('visible');
          gsap.set(member, {
            visibility: 'visible', // Explicitly set visibility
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

          // Ensure visibility is maintained
          gsap.set(member, { visibility: 'visible' });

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
          // Remove classes immediately to prevent visual issues
          member.classList.remove('visible', 'active');

          // Immediately position element on the opposite side for next entry while animating out
          const nextEntryOffsetX = direction > 0 ? -65 : 65; // Opposite side based on navigation direction
          const nextOffsetX = (containerWidth * nextEntryOffsetX) / 100;
          const nextOffsetNormalized = direction > 0 ? -1.5 : 1.5;
          const nextOffsetY =
            -arcHeight * (1 - Math.pow(nextOffsetNormalized, 2));

          // Determine current exit side for animation
          const exitOffsetX = oldRelativePos < 0 ? -65 : 65;
          const offsetX = (containerWidth * exitOffsetX) / 100;
          const offsetNormalized = oldRelativePos < 0 ? -1.5 : 1.5;
          const offsetY = -arcHeight * (1 - Math.pow(offsetNormalized, 2));

          // Keep element visible during exit animation
          gsap.set(member, { visibility: 'visible' });

          // Add to animations array - animate to exit position
          allAnimations.push(
            gsap.to(member, {
              x: offsetX,
              y: offsetY,
              scale: 0.7,
              opacity: 0,
              duration: 0.5,
              ease: 'power2.out',
              onComplete: () => {
                // Only hide visibility AFTER animation completes
                gsap.set(member, {
                  x: nextOffsetX,
                  y: nextOffsetY,
                  scale: 0.7,
                  opacity: 0,
                  visibility: 'visible', // Keep visible but opacity 0
                });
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
          isAnimating = false;
        });
      } else {
        // No animations needed, just reset the flag
        isAnimating = false;
      }
    }

    // Click events for navigation
    prevButton.addEventListener('click', () => navigate(-1)); // Changed from 1 to -1
    nextButton.addEventListener('click', () => navigate(1)); // Changed from -1 to 1

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') navigate(-1); // Changed from 1 to -1
      if (e.key === 'ArrowRight') navigate(1); // Changed from -1 to 1
    });

    // Smooth scroll wheel navigation with rate limiting - horizontal only
    let scrollTimeout;
    let lastScrollTime = 0;
    const scrollThreshold = 25; // Reduced from 50 - more sensitive
    const scrollCooldown = 150; // Reduced from 300ms - more responsive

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
              navigate(1); // Scroll right = previous member (reversed from current direction)
            } else {
              navigate(-1); // Scroll left = next member (reversed from current direction)
            }
          }, 25); // Reduced from 50ms for faster response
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
          navigate(diff > 0 ? -1 : 1); // Reversed direction (was 1 : -1)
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

      // Ensure elements are visible before animating
      gsap.set([positionEl, nameEl, bioEl], { visibility: 'visible' });

      // Much faster, more responsive animation with subtle premium effects
      const contentTl = gsap.timeline();

      // Quick fade out with subtle movement
      contentTl.to([positionEl, nameEl, bioEl], {
        opacity: 0,
        y: 10, // Subtle upward movement
        duration: 0.15,
        ease: 'power2.out',
        onComplete: () => {
          // Update content immediately
          positionEl.textContent = member.position;
          nameEl.textContent = member.name;
          bioEl.textContent = member.bio;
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

      // Add a subtle glow pulse to the container
      contentTl.to(
        detailContainer,
        {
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

    // Position team members in an arc with enhanced transparency and glow effects
    function positionMembersInArc(activeIndex) {
      const allMembers = document.querySelectorAll('.team-member');
      const totalMembers = allMembers.length;

      allMembers.forEach((member, index) => {
        // Calculate relative position from active member
        const relativeIndex = index - activeIndex;

        // Arc parameters
        const arcWidth = 180; // Degrees
        const arcRadius = 200; // Pixels
        const angleStep = arcWidth / (totalMembers - 1);
        const startAngle = -arcWidth / 2;

        // Calculate angle and position
        let angle = startAngle + (index * angleStep);

        // Adjust for active member
        if (index === activeIndex) {
          angle = 0;
        }

        // Convert angle to radians
        const angleRad = angle * (Math.PI / 180);

        // Calculate position on arc
        const x = arcRadius * Math.sin(angleRad);
        const y = -arcRadius * Math.cos(angleRad) + arcRadius;

        // Calculate distance-based properties
        const distance = Math.abs(relativeIndex);
        const scale = distance === 0 ? 1 : Math.max(0.6, 1 - distance * 0.2);

        // Progressive opacity based on distance from center
        let opacity;
        switch (distance) {
          case 0:
            opacity = 1;
            break; // Active - full opacity
          case 1:
            opacity = 0.7;
            break; // Adjacent - 70% opacity
          case 2:
            opacity = 0.4;
            break; // Two away - 40% opacity
          case 3:
            opacity = 0.15;
            break; // Three away - 15% opacity
          default:
            opacity = 0.05;
            break; // Far away - barely visible
        }

        // Set visibility
        if (distance <= 3) {
          member.classList.add('visible');
        } else {
          member.classList.remove('visible');
        }

        // Remove all distance classes
        member.classList.remove('distance-0', 'distance-1', 'distance-2', 'distance-3');

        // Add appropriate distance class
        if (distance <= 3) {
          member.classList.add(`distance-${distance}`);
        }

        // Set active state
        if (index === activeIndex) {
          member.classList.add('active');

          // Animate glow expansion for active member
          gsap.to(member.querySelector('.member-photo-glow'), {
            opacity: 1,
            scale: 1.2,
            duration: 0.6,
            ease: 'back.out(1.7)',
            delay: 0.3, // Delay to let position animation settle
          });

          gsap.to(member.querySelector('.member-photo-container::before'), {
            opacity: 1,
            scale: 1.3,
            duration: 0.8,
            ease: 'back.out(1.7)',
            delay: 0.2,
          });
        } else {
          member.classList.remove('active');

          // Hide glow for non-active members
          gsap.to(member.querySelector('.member-photo-glow'), {
            opacity: 0,
            scale: 0.8,
            duration: 0.3,
            ease: 'power2.out',
          });
        }

        // Animate to position with enhanced easing
        gsap.to(member, {
          x: x,
          y: y,
          scale: scale,
          opacity: opacity,
          duration: 0.5,
          ease: 'power2.out',
        });
      });
    }
  }

  // Initialize hero section animations
  initHeroAnimations();

  /**
   * Initialize hero section animations
   * Using GSAP for premium entrance effects
   */
  function initHeroAnimations() {
    const heroTl = gsap.timeline({
      delay: 0.2, // Reduced delay for faster load
    });

    // First set visibility, then animate opacity and position
    heroTl
      .set(['.team-hero .section-title', '.team-subtitle', '.hero-glow'], {
        visibility: 'visible',
      })
      .fromTo(
        '.team-hero .section-title',
        { y: 50, opacity: 0 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
      )
      .fromTo(
        '.team-subtitle',
        { y: 30, opacity: 0 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
        '-=0.6'
      )
      .fromTo(
        '.hero-glow',
        { scale: 0.8, opacity: 0 },
        { opacity: 1, scale: 1, duration: 1.3, ease: 'power2.out' },
        '-=1.0'
      );
  }

  /**
   * Initialize core values section animations
   */
  function initCoreValuesAnimations() {
    const coreValuesSection = document.querySelector('.core-values-section');
    const sectionTitle = coreValuesSection?.querySelector('.section-title');
    const valueCards = coreValuesSection?.querySelectorAll('.value-card');

    if (sectionTitle) {
      // Set visibility first, then animate
      gsap.set(sectionTitle, { visibility: 'visible' });
      gsap.fromTo(
        sectionTitle,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.2 }
      );
    }

    if (valueCards?.length > 0) {
      // Set visibility first, then animate
      gsap.set(valueCards, { visibility: 'visible' });
      gsap.fromTo(
        valueCards,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.15,
          ease: 'back.out(1.2)',
          delay: 0.4,
        }
      );

      // Add simple hover effects without ScrollTrigger
      valueCards.forEach((card) => {
        const icon = card.querySelector('.value-icon');
        if (icon) {
          card.addEventListener('mouseenter', () => {
            gsap.to(icon, {
              y: -8,
              scale: 1.1,
              duration: 0.3,
              ease: 'power2.out',
            });
          });
          card.addEventListener('mouseleave', () => {
            gsap.to(icon, {
              y: 0,
              scale: 1,
              duration: 0.3,
              ease: 'power2.out',
            });
          });
        }
      });
    }
  }

  /**
   * Initialize CTA section animations
   */
  function initCTAAnimations() {
    const ctaSection = document.querySelector('.team-cta-section');
    const ctaTitle = ctaSection?.querySelector('.cta-title');
    const ctaSubtitle = ctaSection?.querySelector('.cta-subtitle');
    const ctaButton = ctaSection?.querySelector('.cta-button');

    if (ctaSection && ctaTitle && ctaSubtitle && ctaButton) {
      // First set visibility to visible before animating
      gsap.set([ctaTitle, ctaSubtitle, ctaButton], {
        visibility: 'visible',
      });

      // Create a timeline for staggered animation
      const ctaTl = gsap.timeline({
        delay: 0.2,
        scrollTrigger: {
          trigger: ctaSection,
          start: 'top 80%', // Starts animation when top of section is 80% from top of viewport
          once: true, // Only trigger once
        },
      });

      // Staggered animations for CTA section
      ctaTl
        .fromTo(
          ctaTitle,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }
        )
        .fromTo(
          ctaSubtitle,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.5'
        )
        .fromTo(
          ctaButton,
          { opacity: 0, y: 20, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'back.out(1.2)',
          },
          '-=0.4'
        );
    }
  }

  // Initialize core values section animations
  initCoreValuesAnimations();

  // Initialize CTA section animations
  initCTAAnimations();
});

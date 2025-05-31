/**
 * Team Page JavaScript
 * Enhanced GSAP-powered animations for iOS/Apple-inspired interactions with native scrolling
 */

document.addEventListener('DOMContentLoaded', function () {
  // Register GSAP plugins for smoother animations and scroll interactions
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
  // Initialize team carousel
  initTeamCarousel();

  /**
   * Initialize the team member arc carousel with perfect arc, enhanced GSAP animations,
   * and native smooth scrolling for a more interactive experience
   */
  function initTeamCarousel() {
    // Cache DOM elements for better performance
    const track = document.querySelector('.arc-track');
    const arcContainer = document.querySelector('.arc-container');
    const arcGalleryContainer = document.querySelector(
      '.arc-gallery-container'
    );
    const members = document.querySelectorAll('.team-member');
    const prevButton = document.querySelector('.prev-team-member');
    const nextButton = document.querySelector('.next-team-member');
    const detailContainer = document.querySelector('.team-detail-container');
    const connector = document.querySelector('.member-connector');

    // Set variables
    let currentIndex = 0; // This will store the ID of the current member (1-based)
    const totalMembers = members.length;
    let clonedMembers = [];
    let isDragging = false;
    let startX, startScrollLeft, animationFrameId;
    let scrollEndTimer;
    
    // Dynamic arc radius calculation based on screen size
    // This ensures responsive layout on all devices (mobile-first)
    const calculateArcConfig = () => {
      const config = {};

      // Screen width-based calculations
      if (window.innerWidth < 576) {
        // Mobile phones
        config.radius = 180; // Smaller radius for tighter arc
        config.arcHeight = 0.45; // Increased for more pronounced curve
        config.containerHeight = 200;
        config.dimming = 0.7;
        config.itemWidth = 90;
        config.itemGap = 25;
        config.cloneCount = 2;
      } else if (window.innerWidth < 768) {
        // Large phones & small tablets
        config.radius = 200; // Smaller radius for tighter arc
        config.arcHeight = 0.45; // Increased for more pronounced curve
        config.containerHeight = 240;
        config.dimming = 0.6;
        config.itemWidth = 110;
        config.itemGap = 30;
        config.cloneCount = 2;
      } else if (window.innerWidth < 992) {
        // Tablets
        config.radius = 220; // Smaller radius for tighter arc
        config.arcHeight = 0.42; // Increased for more pronounced curve
        config.containerHeight = 280;
        config.dimming = 0.5;
        config.itemWidth = 130;
        config.itemGap = 40;
        config.cloneCount = 2;
      } else if (window.innerWidth < 1200) {
        // Small laptops
        config.radius = 260; // Smaller radius for tighter arc
        config.arcHeight = 0.40; // Increased for more pronounced curve
        config.containerHeight = 320;
        config.dimming = 0.4;
        config.itemWidth = 150;
        config.itemGap = 50;
        config.cloneCount = 3;
      } else {
        // Desktops
        config.radius = 300; // Smaller radius for tighter arc
        config.arcHeight = 0.40; // Increased for more pronounced curve
        config.containerHeight = 350;
        config.dimming = 0.3;
        config.itemWidth = 170;
        config.itemGap = 60;
        config.cloneCount = 3;
      }

      config.itemFullWidth = config.itemWidth + config.itemGap;
      config.totalWidth =
        config.itemFullWidth * (totalMembers + config.cloneCount * 2) - config.itemGap;

      return config;
    };

    // Initialize config with calculated values
    let arcConfig = calculateArcConfig();

    // Set the CSS variable for arc height that's used by other elements
    document.documentElement.style.setProperty(
      '--arc-height',
      `${arcConfig.containerHeight}px`
    );
    arcContainer.style.height = `${arcConfig.containerHeight}px`;

    /**
     * Setup the carousel for native scrolling with cloned items for infinite scrolling
     */
    function setupNativeScrollCarousel() {
      // First clean up any existing cloned members
      if (clonedMembers.length > 0) {
        clonedMembers.forEach((clone) => clone.remove());
        clonedMembers = [];
      }

      // Clone members at the beginning for infinite scrolling
      for (let i = 0; i < arcConfig.cloneCount; i++) {
        const originalMemberIndex = (totalMembers - arcConfig.cloneCount + i + totalMembers) % totalMembers;
        const clone = members[originalMemberIndex].cloneNode(true);
        clone.classList.add('cloned');
        clone.setAttribute('data-clone-of', members[originalMemberIndex].getAttribute('data-member-id'));
        track.insertBefore(clone, track.firstChild);
        clonedMembers.push(clone);
      }
      
      // Clone members at the end for infinite scrolling
      for (let i = 0; i < arcConfig.cloneCount; i++) {
        const originalMemberIndex = i % totalMembers;
        const clone = members[originalMemberIndex].cloneNode(true);
        clone.classList.add('cloned');
        clone.setAttribute('data-clone-of', members[originalMemberIndex].getAttribute('data-member-id'));
        track.appendChild(clone);
        clonedMembers.push(clone);
      }
      
      // Calculate total content width for the track
      const allTrackMembers = track.querySelectorAll('.team-member');
      track.style.width = `${allTrackMembers.length * arcConfig.itemFullWidth - arcConfig.itemGap}px`;

      // Apply horizontal scrolling to container
      arcGalleryContainer.style.overflowX = 'auto';
      arcGalleryContainer.style.overflowY = 'hidden';
      arcGalleryContainer.style.scrollSnapType = 'x mandatory';
      arcGalleryContainer.style.scrollBehavior = 'smooth';

      // Make the track a horizontal flex container
      track.style.display = 'flex';
      track.style.position = 'relative';
      
      // Calculate padding to center the first "real" item initially
      const galleryWidth = arcGalleryContainer.clientWidth;
      const initialPadding = (galleryWidth - arcConfig.itemWidth) / 2;
      track.style.paddingLeft = `${initialPadding}px`;
      track.style.paddingRight = `${initialPadding}px`;

      // Apply proper spacing and initial arc positioning to all items including clones
      const allMembers = track.querySelectorAll('.team-member');
      allMembers.forEach((member, i) => {
        // Set size and margins
        member.style.width = `${arcConfig.itemWidth}px`;
        member.style.height = `${arcConfig.itemWidth}px`;
        member.style.position = 'relative';
        member.style.marginRight = `${arcConfig.itemGap}px`;
        member.style.flexShrink = '0';
        member.style.scrollSnapAlign = 'center';

        // Get real member ID for cloned elements
        let memberId = member.getAttribute('data-member-id');
        if (member.classList.contains('cloned')) {
          memberId = member.getAttribute('data-clone-of');
        }
        const memberIndex = teamMembers.findIndex(tm => tm.id.toString() === memberId);

        // Add click event listener
        member.addEventListener('click', () => {
          if (memberIndex !== -1) {
            const memberElementIndex = Array.from(allMembers).indexOf(member);
            const targetScrollLeft = memberElementIndex * arcConfig.itemFullWidth;
            arcGalleryContainer.scrollTo({
                left: targetScrollLeft,
                behavior: 'smooth',
            });
          }
        });
      });
      
      // Scroll to initial position (first real member)
      const initialScrollTarget = arcConfig.cloneCount * arcConfig.itemFullWidth;
      setTimeout(() => {
        arcGalleryContainer.scrollLeft = initialScrollTarget;
        updateArcPositions();
        updateConnector();
      }, 50);
    }

    /**
     * Updates the arc positions of all members based on their horizontal position
     * Modified to create a downward arc (center at top, sides at bottom)
     */
    function updateArcPositions() {
      const galleryRect = arcGalleryContainer.getBoundingClientRect();
      const galleryCenterX = galleryRect.left + galleryRect.width / 2;
      const allMembers = track.querySelectorAll('.team-member');

      let activeMemberFound = false;
      let newActiveMemberId = currentIndex;
      
      // Maximum rotation angle (used for 3D effect)
      const maxRotationY = 15;
      
      // Maximum vertical displacement for perfect circular arc
      const maxVerticalDisplacement = arcConfig.radius * arcConfig.arcHeight;

      allMembers.forEach((member) => {
        const memberRect = member.getBoundingClientRect();
        const memberCenterX = memberRect.left + memberRect.width / 2;
        const distanceFromGalleryCenter = memberCenterX - galleryCenterX;
        
        // Normalize distance for arc calculations - using smaller divisor for more circular arc
        const normalizedDistance = distanceFromGalleryCenter / (galleryRect.width / 3);
        
        // Calculate the proper arc angle
        const angle = Math.abs(normalizedDistance);
        
        // Create a downward arc (parabolic curve for more circular appearance)
        // When normalizedDistance is 0 (center), yPos will be maximum negative (highest point)
        // When normalizedDistance is large (sides), yPos will be near 0 (lowest point)
        const yPos = -maxVerticalDisplacement * (1 - (angle * angle));
        
        // Scale slightly based on distance from center
        const scale = 1 - Math.min(0.15, Math.abs(normalizedDistance) * 0.1);
        
        // Apply transform with the new yPos for downward arc
        member.style.transform = `translateY(${yPos}px) scale(${scale})`;
        
        // Apply rotation to container
        const photoContainer = member.querySelector('.member-photo-container');
        if (photoContainer) {
          const rotationY = -normalizedDistance * maxRotationY;
          photoContainer.style.transform = `rotateY(${rotationY}deg)`;
        }

        // Adjust opacity based on distance
        const opacity = Math.max(
          0.4,
          1 - Math.min(0.9, Math.abs(normalizedDistance) * arcConfig.dimming)
        );
        member.style.opacity = opacity;

        // Set z-index to bring center items forward
        member.style.zIndex = Math.round(
          100 - Math.abs(normalizedDistance) * 50
        );
        
        // Add/remove active class based on proximity to center
        if (Math.abs(distanceFromGalleryCenter) < arcConfig.itemWidth / 2) {
          member.classList.add('active');
          activeMemberFound = true;
          
          // Update current Member ID based on the active item in view
          let memberIdStr = member.getAttribute('data-member-id');
          if (member.classList.contains('cloned')) {
            memberIdStr = member.getAttribute('data-clone-of');
          }
          newActiveMemberId = parseInt(memberIdStr);
        } else {
          member.classList.remove('active');
        }
      });
      
      // If the active member ID has changed, update details
      if (newActiveMemberId !== currentIndex && newActiveMemberId > 0) {
        currentIndex = newActiveMemberId;
        const memberIndexToUpdate = teamMembers.findIndex(tm => tm.id === currentIndex);
        if (memberIndexToUpdate !== -1) {
          updateMemberDetails(memberIndexToUpdate);
        }
      }

      updateConnector();
    }

    /**
     * Update the connector position to the active member
     */
    function updateConnector() {
      const activeMember = track.querySelector('.team-member.active');
      if (activeMember) {
        connector.classList.add('visible');
      } else {
        connector.classList.remove('visible');
      }
    }
    
    /**
     * Update team member details with smooth animations
     * @param {number} index - The 0-based index of the team member in teamMembers array
     */
    function updateMemberDetails(index) {
      if (index < 0 || index >= teamMembers.length) return;
      const member = teamMembers[index];

      const positionEl = document.querySelector('.member-position');
      const nameEl = document.querySelector('.member-name');
      const bioEl = document.querySelector('.member-bio');
      const socialEl = document.querySelector('.member-social');

      const contentTl = gsap.timeline();
      contentTl.to(
        detailContainer,
        {
          boxShadow: '0 15px 40px rgba(66, 133, 244, 0.25)',
          duration: 0.6,
          yoyo: true,
          repeat: 1,
        },0);
      contentTl.to([positionEl, nameEl, bioEl, socialEl], {
        opacity: 0, y: 15, duration: 0.3, stagger: 0.05,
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
        opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
      });
      contentTl.play();
    }

    /**
     * Find and snap to the closest team member after drag or scroll end.
     * Improved precision to ensure one item at a time movement
     */
    function snapToClosestMember() {
      // If we're handling infinite scroll, don't snap
      if (window.isHandlingInfiniteScroll) return;
      
      const currentScroll = arcGalleryContainer.scrollLeft;
      
      // Calculate the item index based on current scroll position
      const closestItemIndex = Math.round(currentScroll / arcConfig.itemFullWidth);
      const targetScrollLeft = closestItemIndex * arcConfig.itemFullWidth;
      
      // Only snap if we're not already perfectly aligned
      if (Math.abs(currentScroll - targetScrollLeft) > 2) {
        arcGalleryContainer.scrollTo({
          left: targetScrollLeft,
          behavior: 'smooth'
        });
      }
    }

    /**
     * Handle infinite carousel scrolling with improved stability
     */
    function handleInfiniteScroll() {
      // Store current scroll position
      const currentScroll = arcGalleryContainer.scrollLeft;
      const totalScrollableWidth = track.scrollWidth - arcGalleryContainer.clientWidth;
      const actualContentWidth = totalMembers * arcConfig.itemFullWidth;
      
      // We're already handling a scroll jump - exit to prevent recursion
      if (window.isHandlingInfiniteScroll) return;
      
      // More precise threshold calculation
      const beginningThreshold = arcConfig.itemFullWidth * (arcConfig.cloneCount / 2);
      const endThreshold = totalScrollableWidth - beginningThreshold;

      try {
        // If scrolled too far to the beginning
        if (currentScroll < beginningThreshold) {
          // Set flag to prevent recursion
          window.isHandlingInfiniteScroll = true;
          
          // Disable all scroll-related event listeners temporarily
          arcGalleryContainer.removeEventListener('scroll', handleScroll);
          arcGalleryContainer.style.scrollBehavior = 'auto';
          
          // Jump to equivalent position near the end (precise calculation)
          const jumpAmount = actualContentWidth;
          arcGalleryContainer.scrollLeft = currentScroll + jumpAmount;
          
          // Re-enable scroll after jump is complete
          setTimeout(() => {
            arcGalleryContainer.style.scrollBehavior = 'smooth';
            arcGalleryContainer.addEventListener('scroll', handleScroll);
            window.isHandlingInfiniteScroll = false;
          }, 50);
        }
        // If scrolled too far to the end
        else if (currentScroll > endThreshold) {
          // Set flag to prevent recursion
          window.isHandlingInfiniteScroll = true;
          
          // Disable all scroll-related event listeners temporarily
          arcGalleryContainer.removeEventListener('scroll', handleScroll);
          arcGalleryContainer.style.scrollBehavior = 'auto';
          
          // Jump to equivalent position near the start (precise calculation)
          const jumpAmount = actualContentWidth;
          arcGalleryContainer.scrollLeft = currentScroll - jumpAmount;
          
          // Re-enable scroll after jump is complete
          setTimeout(() => {
            arcGalleryContainer.style.scrollBehavior = 'smooth';
            arcGalleryContainer.addEventListener('scroll', handleScroll);
            window.isHandlingInfiniteScroll = false;
          }, 50);
        }
      } catch (e) {
        console.error('Error in handleInfiniteScroll:', e);
        window.isHandlingInfiniteScroll = false;
        arcGalleryContainer.addEventListener('scroll', handleScroll);
      }
    }

    // Initialize the native scrolling carousel
    setupNativeScrollCarousel();
    
    // Initial detail update for the first member
    if (teamMembers.length > 0) {
        currentIndex = teamMembers[0].id;
        updateMemberDetails(0); 
    }

    // Add event listeners for native scrolling and dragging
    let scrollTimeout;
    arcGalleryContainer.addEventListener('scroll', () => {
      if (isDragging) return;
      
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(updateArcPositions);

      clearTimeout(scrollTimeout);
      
      scrollTimeout = setTimeout(() => {
        if (!isDragging) {
          // Handle infinite scrolling first
          handleInfiniteScroll();
          
          // Then snap to closest member if needed
          const beginningThreshold = arcConfig.itemFullWidth * (arcConfig.cloneCount / 2);
          const endThreshold = (track.scrollWidth - arcGalleryContainer.clientWidth) - beginningThreshold;
          
          // Only snap if we're not in the clone threshold areas
          if (arcGalleryContainer.scrollLeft >= beginningThreshold && 
              arcGalleryContainer.scrollLeft <= endThreshold) {
            snapToClosestMember();
          }
        }
      }, 150); // Reduced timeout for faster response
    });

    // Mouse/touch drag events
    arcGalleryContainer.addEventListener('mousedown', handleDragStart);
    arcGalleryContainer.addEventListener('touchstart', handleDragStart, { passive: true });

    document.addEventListener('mousemove', handleDragging);
    document.addEventListener('touchmove', handleDragging, { passive: false });

    document.addEventListener('mouseup', handleDragEnd);
    document.addEventListener('touchend', handleDragEnd);

    // Click event handlers for navigation buttons
    prevButton.addEventListener('click', navigatePrevious);
    nextButton.addEventListener('click', navigateNext); 
    

    // Handle window resize for responsive layout
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        arcConfig = calculateArcConfig();
        document.documentElement.style.setProperty('--arc-height', `${arcConfig.containerHeight}px`);
        arcContainer.style.height = `${arcConfig.containerHeight}px`;
        
        // Store current centered member's original index before rebuilding
        const activeEl = track.querySelector('.team-member.active');
        let activeMemberOriginalId = teamMembers[0].id;
        if (activeEl) {
            let id = activeEl.getAttribute('data-member-id');
            if (activeEl.classList.contains('cloned')) {
                id = activeEl.getAttribute('data-clone-of');
            }
            activeMemberOriginalId = parseInt(id);
        }
        const activeMemberArrayIndex = teamMembers.findIndex(m => m.id === activeMemberOriginalId);
        
        // Ensure activeMemberArrayIndex is valid
        const validActiveMemberArrayIndex = activeMemberArrayIndex >= 0 ? activeMemberArrayIndex : 0;

        setupNativeScrollCarousel();
        
        setTimeout(() => {
            const targetItemElementIndex = arcConfig.cloneCount + validActiveMemberArrayIndex;
            const targetScrollLeft = targetItemElementIndex * arcConfig.itemFullWidth;
            arcGalleryContainer.scrollTo({ left: targetScrollLeft, behavior: 'auto' });
            updateArcPositions();
            updateConnector();
        }, 100);

        // Update arc visual guide
        const arcVisualGuide = document.querySelector('.arc-visual-guide');
        if (arcVisualGuide) {
          arcVisualGuide.style.width = `${Math.min(90, window.innerWidth * 0.9)}%`;
          arcVisualGuide.style.maxWidth = `${Math.min(800, window.innerWidth * 0.9)}px`;
          arcVisualGuide.style.height = `${arcConfig.containerHeight}px`;
        }
      }, 250); 
    });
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

// Remove the document-level event listeners that were added outside the DOMContentLoaded scope
document.removeEventListener('DOMContentLoaded', function() {
  document.querySelector('.prev-team-member').addEventListener('click', navigatePrevious);
  document.querySelector('.next-team-member').addEventListener('click', navigateNext);
});

// Add correct event listeners for buttons within the proper scope
document.addEventListener('DOMContentLoaded', function() {
  const prevButton = document.querySelector('.prev-team-member');
  const nextButton = document.querySelector('.next-team-member');
  
  if (prevButton) prevButton.addEventListener('click', navigatePrevious);
  if (nextButton) nextButton.addEventListener('click', navigateNext);
});

/**
 * Navigate to previous team member
 */
function navigatePrevious() {
  // Get current scroll position
  const currentScroll = arcGalleryContainer.scrollLeft;
  
  // Calculate current approximate item index
  const currentItemIndex = Math.round(currentScroll / arcConfig.itemFullWidth);
  
  // Target the previous item (ensure it's at least 0)
  const targetItemIndex = Math.max(0, currentItemIndex - 1);
  
  // Calculate exact scroll position
  const targetScrollLeft = targetItemIndex * arcConfig.itemFullWidth;
  
  // Scroll to target position
  arcGalleryContainer.scrollTo({
    left: targetScrollLeft,
    behavior: 'smooth'
  });
}

/**
 * Navigate to next team member
 */
function navigateNext() {
  // Get current scroll position
  const currentScroll = arcGalleryContainer.scrollLeft;
  
  // Calculate current approximate item index
  const currentItemIndex = Math.round(currentScroll / arcConfig.itemFullWidth);
  
  // Target the next item (ensure it doesn't exceed maximum)
  const maxIndex = track.children.length - 1;
  const targetItemIndex = Math.min(maxIndex, currentItemIndex + 1);
  
  // Calculate exact scroll position
  const targetScrollLeft = targetItemIndex * arcConfig.itemFullWidth;
  
  // Scroll to target position
  arcGalleryContainer.scrollTo({
    left: targetScrollLeft,
    behavior: 'smooth'
  });
}

document.addEventListener('DOMContentLoaded', async function () {
  // Debug flag - set to false to disable all console logs
  const DEBUG = false;

  /**
   * Logo data provider - abstracts the source of logo data
   * This makes it easy to switch to Directus later without changing carousel code
   */
  async function getPartnerLogos() {
    // In the future, this function will fetch from Directus API
    try {
      // FUTURE: Replace with Directus API call when ready
      // Example: const response = await fetch('/api/logos');
      // return await response.json();

      // For now, try a local JSON file that mimics Directus response format
      const response = await fetch('logos/partners.json');
      if (response.ok) {
        const data = await response.json();
        DEBUG && console.log('Loaded logos from JSON file');
        return data;
      }
    } catch (error) {
      DEBUG &&
        console.log(
          'Could not load logos from API/JSON, falling back to detection'
        );
    }

    // Fallback to dynamic file detection
    return await detectLocalLogos();
  }

  /**
   * Detects available logo files by checking for their existence
   * This is used as a fallback when the API/JSON approach fails
   */
  async function detectLocalLogos() {
    const logos = [];
    const extensions = ['png', 'svg', 'webp'];
    const baseNames = ['image', 'logo', 'vector'];

    async function checkImage(filename) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = `logos/${filename}?t=${new Date().getTime()}`;
      });
    }

    const batchSize = 10;
    const allPossibleFiles = [];

    for (const baseName of baseNames) {
      for (let i = 1; i <= 100; i++) {
        for (const ext of extensions) {
          allPossibleFiles.push(`${baseName}${i}.${ext}`);
        }
      }
    }

    for (let i = 0; allPossibleFiles.length; i += batchSize) {
      const batch = allPossibleFiles.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map((file) =>
          checkImage(file).then((exists) => (exists ? file : null))
        )
      );

      logos.push(...results.filter(Boolean));
      if (logos.length >= 30) break;
    }

    // Final fallback to hardcoded list
    if (logos.length === 0) {
      DEBUG && console.warn('No logos found, using fallback list');
      return [
        'image4.png',
        'image5.png',
        'image6.png',
        'image7.png',
        'image8.png',
        'image9.png',
        'image10.png',
        'image11.png',
        'image12.png',
      ];
    }

    return logos;
  }

  // Get logos using our abstracted data provider
  const allLogos = await getPartnerLogos();
  DEBUG && console.log(`Found ${allLogos.length} logo files`);

  // Helper function to create logo elements with format handling
  function createLogoElement(logo) {
    const logoCard = document.createElement('div');
    logoCard.className = 'logo-card';

    const img = document.createElement('img');

    // Handle different data formats - direct string (legacy) or Directus format
    const logoPath =
      typeof logo === 'string'
        ? `logos/${logo}`
        : logo.directus_files_id?.filename
          ? `${logo.directus_files_id.filename_download}` // Directus format
          : `logos/${logo.filename || logo.path || logo}`;

    img.src = logoPath;
    img.alt =
      typeof logo === 'string' ? 'Partner Logo' : logo.alt || 'Partner Logo';
    img.loading = 'lazy';

    // Add special handling for SVGs
    if (logoPath.endsWith('.svg')) {
      img.classList.add('svg-logo');
    }

    logoCard.appendChild(img);
    return logoCard;
  }

  // Shuffle function to randomize logo order
  function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

  // Get all carousel rings
  const carouselRings = document.querySelectorAll('.carousel-ring');

  // Generate partner logos without repeating in rows
  if (carouselRings.length) {
    // Create a master shuffled copy of all logos
    let masterLogosList = shuffleArray([...allLogos]);

    // Make sure we have enough unique logos
    while (masterLogosList.length < allLogos.length * 1.5) {
      masterLogosList = [...masterLogosList, ...shuffleArray([...allLogos])];
    }

    // Divide logos into non-overlapping sets for each row
    const logosPerRow = Math.min(
      10,
      Math.floor(masterLogosList.length / carouselRings.length)
    );

    carouselRings.forEach((ring, ringIndex) => {
      const ringInner = ring.querySelector('.carousel-ring-inner');

      // Clear any existing content
      ringInner.innerHTML = '';

      // Get unique logos for this row - no overlap between rows
      const startIdx = ringIndex * logosPerRow;
      const rowLogos = masterLogosList.slice(startIdx, startIdx + logosPerRow);

      // Add logos to this row
      rowLogos.forEach((logo) => {
        const logoCard = createLogoElement(logo);
        ringInner.appendChild(logoCard);
      });

      // Create enough duplicates to ensure the carousel can be seamless
      const totalWidth = logosPerRow * (180 + 40); // logo width + margins
      const viewportWidth = window.innerWidth;
      const duplicationsNeeded =
        Math.ceil((viewportWidth * 3) / totalWidth) + 1;

      for (let i = 0; i < duplicationsNeeded; i++) {
        const clones = Array.from(ringInner.children).map((node) =>
          node.cloneNode(true)
        );
        clones.forEach((clone) => ringInner.appendChild(clone));
      }
    });
  }

  // Set up the row rotation for the round-robin effect
  function setupRowRotation() {
    const carousel = document.querySelector('.logo-carousel');
    const rings = Array.from(document.querySelectorAll('.carousel-ring'));

    if (!carousel || rings.length !== 3) return;

    // Initialize a counter to track position
    let rotationCounter = 0;

    // Set up the rotation interval
    setInterval(() => {
      rotationCounter++;

      // Calculate new positions based on counter
      const positions = [];

      // This will cycle through the positions in a round-robin pattern
      for (let i = 0; i < 3; i++) {
        positions.push((i + rotationCounter) % 3);
      }

      // Apply positions with slow transition
      rings.forEach((ring, i) => {
        // Map position 0->top, 1->middle, 2->bottom
        const newPosition = positions[i] * 150; // 150px between each row

        // Ensure smooth transition between positions
        ring.style.transition = 'top 2s cubic-bezier(0.25, 0.1, 0.25, 1)';
        ring.style.top = `${newPosition}px`;

        // Ensure the animation keeps running while we reposition
        const inner = ring.querySelector('.carousel-ring-inner');
        if (inner) {
          inner.style.animationPlayState = 'running';
        }
      });
    }, 30000); // Rotate every 30 seconds
  }

  // Simple fade-in and slide-up animations for partners section
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Animate the title with a simple fade in and slide up
    gsap.from('.partners-content', {
      y: 50,
      opacity: 0,
      duration: 1,
      scrollTrigger: {
        trigger: '.partners-section',
        start: 'top 80%',
      },
    });

    // Animate each row with a staggered fade in and slide up
    gsap.from('.carousel-ring', {
      y: 50,
      opacity: 0,
      stagger: 0.3, // Each row animates 0.3s after the previous one
      duration: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.logo-carousel',
        start: 'top 80%',
        onComplete: () => {
          // Start the horizontal scrolling and rotation after animation completes
          document.querySelectorAll('.carousel-ring-inner').forEach((inner) => {
            inner.style.animationPlayState = 'running';
          });
          setupRowRotation();
        },
      },
    });
  } else {
    // Fallback if GSAP is not available
    document.querySelectorAll('.carousel-ring-inner').forEach((inner) => {
      inner.style.animationPlayState = 'running';
    });
    setupRowRotation();
  }

  // Handle visibility optimizations for the carousel
  function optimizeCarouselPerformance() {
    const carousel = document.querySelector('.logo-carousel');
    if (!carousel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const rings = entry.target.querySelectorAll('.carousel-ring-inner');
          if (entry.isIntersecting) {
            // Resume animations when visible
            rings.forEach((ring) => {
              ring.style.animationPlayState = 'running';
            });
          } else {
            // Pause animations when not visible to save resources
            rings.forEach((ring) => {
              ring.style.animationPlayState = 'paused';
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(carousel);
  }
  function setupCardHoverEffects() {
    document.querySelectorAll('.logo-card').forEach((card) => {
      // Set initial CSS variables and states
      gsap.set(card, {
        '--center-opacity': 0.6,
        '--edge-opacity': 0.3,
        transformOrigin: 'center',
        boxShadow: 'none',
        y: 0,
      });

      // Create a unified timeline for synchronized animations
      const hoverTimeline = gsap
        .timeline({ paused: true })
        .to(card, {
          '--center-opacity': 0.9,
          '--edge-opacity': 0.9,
          y: -5,
          boxShadow:
            '0 15px 35px rgba(0, 0, 0, 0.2), inset 0 0 0 1px rgba(255, 255, 255, 0.3)',
          duration: 0.2,
          ease: 'linear',
        })
        .to(
          card.querySelector('img'),
          {
            scale: 1.05,
            duration: 0.3,
            ease: 'linear',
          },
          0
        ); // The '0' means this animation starts at the same time as the card animation

      // Handle mouse events
      card.addEventListener('mouseenter', () => hoverTimeline.play());
      card.addEventListener('mouseleave', () => hoverTimeline.reverse());
    });
  }

  function setupContinuousHoverCheck() {
    const carousel = document.querySelector('.logo-carousel');
    if (!carousel) return;

    // Check hover state every frame during animation
    function checkHover() {
      // Get current mouse position and element under it
      const element = document.elementFromPoint(
        lastKnownMouseX,
        lastKnownMouseY
      );
      const currentCard = element?.closest('.logo-card');

      // Process cards in smaller chunks to prevent performance violations
      const cards = document.querySelectorAll('.logo-card');
      const processCards = (startIndex = 0) => {
        const chunkSize = 3; // Process 3 cards at a time to reduce load
        const endIndex = Math.min(startIndex + chunkSize, cards.length);

        for (let i = startIndex; i < endIndex; i++) {
          const card = cards[i];
          if (card !== currentCard) {
            card.dispatchEvent(new Event('mouseleave'));
          } else {
            card.dispatchEvent(new Event('mouseenter'));
          }
        }

        // Process next chunk if needed with a small delay
        if (endIndex < cards.length) {
          setTimeout(() => processCards(endIndex), 5);
        }
      };

      processCards();

      // Continue checking on next frame if carousel is visible
      if (carousel.offsetParent !== null) {
        requestAnimationFrame(checkHover);
      }
    }

    // Track mouse position
    let lastKnownMouseX = 0;
    let lastKnownMouseY = 0;

    document.addEventListener('mousemove', (e) => {
      lastKnownMouseX = e.clientX;
      lastKnownMouseY = e.clientY;
    });

    // Start the continuous check
    checkHover();
  }

  setupContinuousHoverCheck();

  // Initialize hover effects
  setupCardHoverEffects();

  // Call performance optimization
  optimizeCarouselPerformance();
});

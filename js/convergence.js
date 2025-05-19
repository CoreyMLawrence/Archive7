// Convergence section animations with GSAP and ScrollTrigger
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize if the convergence section exists
  const convergenceSection = document.getElementById('convergence');
  if (!convergenceSection) return;

  // Make sure GSAP and ScrollTrigger are available
  if (!window.gsap || !window.ScrollTrigger) {
    console.error('GSAP or ScrollTrigger not loaded');
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  // Store centerDist globally
  window.centerDist = 0.125;

  // Compute intersection points of two equal circles
  function getIntersection(A, B, r) {
    const dx = B.x - A.x,
      dy = B.y - A.y;
    const d = Math.hypot(dx, dy);
    if (d > 2 * r) return [];
    const a = d / 2,
      h = Math.sqrt(r * r - a * a);
    const xm = A.x + dx * 0.5,
      ym = A.y + dy * 0.5;
    const rx = -dy * (h / d),
      ry = dx * (h / d);
    return [
      { x: xm + rx, y: ym + ry },
      { x: xm - rx, y: ym - ry },
    ];
  }

  function positionCircles() {
    const container = document.querySelector('.venn-graphic');
    const { width, height } = container.getBoundingClientRect();
    const circleRadius = width * 0.15; // 15% diameter factor
    const cx = width / 2,
      cy = height * 0.55; // Shifted down to account for header
    const angles = [270, 30, 150];
    const selectors = [
      '.circle.healthcare',
      '.circle.retail',
      '.circle.investment',
    ];

    // Size circles
    selectors.forEach((sel) => {
      const el = container.querySelector(sel);
      el.style.width = el.style.height = `${circleRadius * 2}px`;
    });

    // Position centers using global centerDist variable
    window.centers = angles.map((deg, i) => {
      const rad = (deg * Math.PI) / 180;
      const x = cx + width * window.centerDist * Math.cos(rad);
      const y = cy + width * window.centerDist * Math.sin(rad);
      const el = container.querySelector(selectors[i]);
      el.style.left = `${x - circleRadius}px`;
      el.style.top = `${y - circleRadius}px`;
      return { x, y };
    });
  }

  function updateTrianglePoints() {
    try {
      // Use the three true centers to find pairwise intersections
      const [A, B, C] = window.centers;
      if (!A || !B || !C) {
        console.error('Circle centers not properly defined');
        return;
      }

      const r = parseFloat(document.querySelector('.circle').style.width) / 2;

      // Get intersections between pairs of circles
      const AB_intersections = getIntersection(A, B, r);
      const BC_intersections = getIntersection(B, C, r);
      const CA_intersections = getIntersection(C, A, r);

      if (
        AB_intersections.length === 0 ||
        BC_intersections.length === 0 ||
        CA_intersections.length === 0
      ) {
        console.warn('Some circles do not intersect - reducing centerDist');
        window.centerDist = window.centerDist * 0.9; // Reduce by 10%
        positionCircles();
        return updateTrianglePoints(); // Try again
      }

      // Find which intersection point from each pair is inside the third circle
      const AB = AB_intersections.find(p => Math.hypot(p.x - C.x, p.y - C.y) < r);
      const BC = BC_intersections.find(p => Math.hypot(p.x - A.x, p.y - A.y) < r);
      const CA = CA_intersections.find(p => Math.hypot(p.x - B.x, p.y - B.y) < r);

      // Log intersection points for debugging
      console.log('AB intersection in C:', AB);
      console.log('BC intersection in A:', BC);
      console.log('CA intersection in B:', CA);

      if (!AB || !BC || !CA) {
        console.warn('Could not find all intersection points');
        return;
      }

      // Create a path with circle arcs instead of straight lines
      // Format: M(start) A(rx,ry rotation,large-arc,sweep x,y) x3
      const path = document.querySelector('.niche-triangle path');
      
      // Calculate the arc parameters for each segment
      // We need to determine which center (A, B, or C) to use for each arc
      const pathData = [
        `M${AB.x},${AB.y}`,
        createArc(AB, BC, r, C), // Arc from AB to BC around center C
        createArc(BC, CA, r, A), // Arc from BC to CA around center A
        createArc(CA, AB, r, B), // Arc from CA to AB around center B
        'Z' // Close the path
      ].join(' ');
      
      path.setAttribute('d', pathData);
      console.log('Path data set to:', pathData);
      
      // Force the path to be visible for debugging
      path.setAttribute('stroke', '#00c2a8');
      path.setAttribute('stroke-width', '5');
      
    } catch (error) {
      console.error('Error in updateTrianglePoints:', error);
    }
  }
  
  // Helper function to create an SVG arc between two points around a center
  function createArc(start, end, radius, center) {
    // Calculate the angle between the points from the center
    const angle1 = Math.atan2(start.y - center.y, start.x - center.x);
    const angle2 = Math.atan2(end.y - center.y, end.x - center.x);
    
    // Determine if we should use the large arc (more than 180 degrees)
    let largeArcFlag = Math.abs(angle2 - angle1) > Math.PI ? 1 : 0;
    
    // Determine the sweep direction
    // This is a bit tricky - we want to go along the outside edge of the three-circle intersection
    // For the true Venn diagram case, we always want the small arc (the inside part)
    const sweepFlag = 1;
    
    // Return the arc command
    return `A${radius},${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x},${end.y}`;
  }

  // Set initial states
  gsap.set('.circle.healthcare', { yPercent: -150, opacity: 0 });
  gsap.set('.circle.retail', { xPercent: 150, opacity: 0 });
  gsap.set('.circle.investment', { xPercent: -150, opacity: 0 });
  gsap.set('.niche-triangle', { opacity: 0, scale: 1 });
  gsap.set('.niche-triangle polygon', { strokeWidth: 4 }); // Thicker stroke for better visibility
  gsap.set('.niche-overlay', { opacity: 0 });

  // Create the GSAP timeline
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#convergence',
      start: 'top top',
      end: '+=300%',
      scrub: true,
      pin: true,
      anticipatePin: 1,
    },
  });

  // A: circles fly in (0 → 0.8)
  tl.to(
    '.circle',
    { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.8, ease: 'power3.out' },
    0
  );

  // B: draw the true overlap path (0.8 → 1.4)
  tl.to(
    '.niche-triangle',
    {
      opacity: 1,
      duration: 0.01,
    },
    0.8
  ).fromTo(
    '.niche-triangle path',
    {
      strokeDasharray: function () {
        // Calculate actual perimeter of the path
        const path = document.querySelector('.niche-triangle path');
        if (!path) {
          console.error('Path element not found!');
          return 1000;
        }
        
        try {
          const length = path.getTotalLength ? path.getTotalLength() : 1000;
          console.log('SVG path length:', length);
          return length;
        } catch (e) {
          console.error('Error getting path length:', e);
          return 1000;
        }
      },
      strokeDashoffset: function () {
        const path = document.querySelector('.niche-triangle path');
        return path && path.getTotalLength ? path.getTotalLength() : 1000;
      }
    },
    {
      strokeDashoffset: 0,
      duration: 0.6,
      ease: 'power1.out',
      onStart: function() {
        console.log('Starting path stroke animation!');
      }
    },
    0.9
  );
  
  // C: fill path then "dive in" with expansion (1.4 → 1.8)
  tl.to(
    '.niche-triangle path',
    {
      attr: { fill: '#00c2a8' },  // Hardcoded teal for visibility
      duration: 0.2,
      ease: 'none',
    },
    1.4
  )
    .to(
      '.niche-triangle',
      {
        scale: 40,               // Large scale for full coverage
        transformOrigin: 'center center', // Ensure scaling from center
        duration: 0.8,           // Longer duration for smoother animation
        ease: 'power2.in',      // Improved easing for smoother expansion
        force3D: true,          // Force 3D acceleration to reduce pixelation
        z: 0.01,                // Slight 3D transform to trigger hardware acceleration
      },
      1.4
    )
    .to(
      '#convergence',
      {
        backgroundColor: 'var(--niche-bg)',
        duration: 0.4,
        ease: 'none',
      },
      1.6    // Slightly delayed from the start of expansion
    )
    .to(
      '.niche-triangle',
      {
        opacity: 0,
        duration: 0.2,
        ease: 'power1.out',
      },
      1.9    // Fade out after expansion is well underway
    );

  // D: reveal niche text after full-screen fill (1.8 → 2.4)
  tl.to(
    '.niche-overlay',
    { opacity: 1, duration: 0.6, ease: 'power1.out' },
    1.8
  );

  // E: optional hide & release (2.7 → 3.0)
  tl.to(
    '.niche-overlay',
    { opacity: 0, duration: 0.3, ease: 'power1.in' },
    2.7
  );

  // Initialize and set up resize handling
  positionCircles();
  updateTrianglePoints();

  window.addEventListener('resize', () => {
    positionCircles();
    updateTrianglePoints();
    ScrollTrigger.refresh();
  });

  // iOS-specific optimizations
  const iOSOptimizations = () => {
    // iOS Safari specific optimizations
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if (isIOS) {
      // Add force3D for better performance on mobile
      gsap.set(['.circle'], { force3D: true });
    }
  };

  // Apply optimizations
  iOSOptimizations();
});

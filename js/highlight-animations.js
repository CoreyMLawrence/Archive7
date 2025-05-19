document.addEventListener('DOMContentLoaded', function () {
  gsap.registerPlugin(ScrollTrigger);

  // Pre-initialize gradients
  function initializeGradients() {
    gsap.set('.highlight-group', {
      '--gradient-color1': '#fff',
      '--gradient-color2': '#fff',
      '--gradient-color3': '#fff',
      overwrite: 'auto',
    });
  }

  function setupHighlightAnimations() {
    const container = document.querySelector('.highlight-text-container');
    const highlights = [
      document.querySelector('.highlight-group[data-part="1"]'),
      document.querySelector('.highlight-group[data-part="2"]'),
      document.querySelector('.highlight-group[data-part="3"]'),
    ];

    // Get reference to first word
    const firstWord = document.querySelector('.first-word');
    let hasAnimatedFirstWord = false;

    const getColor = (cssVar) => {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue(cssVar)
        .trim();
      return value || '#fff';
    };

    const colors = {
      white: '#ffffff',
      blue: getColor('--cyan'),
      cyan: getColor('--cyan'),
      purple: getColor('--gradient-purple'),
    };

    const gradientPresets = [
      [colors.blue, colors.cyan, colors.purple], // Part 1
      [colors.purple, colors.cyan, colors.blue], // Part 2
      [colors.blue, colors.cyan, colors.purple], // Part 3
    ];

    function createGradientAnimation(element, colors) {
      gsap.to(element, {
        '--gradient-color1': colors[0],
        '--gradient-color2': colors[1],
        '--gradient-color3': colors[2],
        duration: 0.7,
        ease: 'expo.out',
        overwrite: 'auto',
      });
    }

    let currentActive = -1;
    let animating = false;

    ScrollTrigger.create({
      trigger: container,
      start: 'top 70%', // Start animation earlier for better visibility
      end: 'bottom center',
      onUpdate: (self) => {
        if (animating) return;

        const sectionHeight = 1 / highlights.length;
        const newActive = Math.floor(self.progress / sectionHeight);

        if (newActive !== currentActive) {
          animating = true;
          currentActive = newActive;

          // Animate all highlights
          highlights.forEach((highlight, index) => {
            if (index === currentActive) {
              // Add animation to the first highlight's first word
              if (index === 0 && !hasAnimatedFirstWord) {
                hasAnimatedFirstWord = true;
                createGradientAnimation(highlight, gradientPresets[index]);

                // Add animation class with slight delay for better visual sequence
                setTimeout(() => {
                  highlight.classList.add('animate-first-word');
                }, 100);
              } else {
                createGradientAnimation(highlight, gradientPresets[index]);
              }
            } else {
              createGradientAnimation(highlight, [
                colors.white,
                colors.white,
                colors.white,
              ]);
            }
          });

          // Prevent rapid successive triggers
          setTimeout(() => (animating = false), 50);
        }
      },
      onLeave: () => {
        highlights.forEach((highlight) => {
          createGradientAnimation(highlight, [
            colors.white,
            colors.white,
            colors.white,
          ]);
        });
        currentActive = -1;
      },
      onLeaveBack: () => {
        highlights.forEach((highlight) => {
          createGradientAnimation(highlight, [
            colors.white,
            colors.white,
            colors.white,
          ]);
        });
        currentActive = -1;
      },
    });
  }

  initializeGradients();
  setupHighlightAnimations();
  ScrollTrigger.refresh();
});

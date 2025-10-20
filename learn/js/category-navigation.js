/**
 * Category Navigation and Filtering for Learn Page
 * Beautiful GSAP-driven animations with optimized performance
 * Includes mobile scroll centering functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  initCategoryNavigation();

  function initCategoryNavigation() {
    const categoryNav = document.querySelector('.category-nav');
    const categoryNavWrapper = document.querySelector('.category-nav-wrapper');
    const categoryNavButtons = document.querySelectorAll('.category-nav-btn');
    const articles = document.querySelectorAll('.learn-post');

    if (
      !categoryNav ||
      !categoryNavWrapper ||
      !categoryNavButtons.length ||
      !articles.length
    ) {
      console.warn('Category navigation elements not found');
      return;
    }

    // Store active timeline for cleanup
    let activeTimeline = null;

    // Function to scroll active button to center (like pillar nav)
    const scrollButtonToCenter = (button) => {
      if (!categoryNavWrapper || !button) return;

      const buttonsContainer = categoryNavWrapper.querySelector(
        '.category-nav-buttons'
      );
      if (!buttonsContainer) return;

      // Get dimensions
      const wrapperRect = categoryNavWrapper.getBoundingClientRect();
      const containerWidth = wrapperRect.width;
      const totalScrollWidth = categoryNavWrapper.scrollWidth;
      const maxScrollLeft = totalScrollWidth - containerWidth;

      // Check if this is the last button
      const isLastButton =
        button === categoryNavButtons[categoryNavButtons.length - 1];

      // Calculate button position relative to the wrapper's scroll position
      const buttonRect = button.getBoundingClientRect();
      const buttonLeftRelativeToWrapper = buttonRect.left - wrapperRect.left;
      const buttonRightRelativeToWrapper =
        buttonLeftRelativeToWrapper + buttonRect.width;

      // Calculate where the button center currently is relative to wrapper
      const buttonCenterRelativeToWrapper =
        buttonLeftRelativeToWrapper + buttonRect.width / 2;
      const containerCenter = containerWidth / 2;

      // Calculate the ideal scroll position to center the button
      const scrollAdjustment = buttonCenterRelativeToWrapper - containerCenter;
      const idealScrollLeft = categoryNavWrapper.scrollLeft + scrollAdjustment;

      // Determine the actual scroll position
      let targetScrollLeft;

      if (isLastButton) {
        // For the last button, always scroll to the maximum to show the spacer
        targetScrollLeft = maxScrollLeft;
      } else if (idealScrollLeft <= 0) {
        // If centering would scroll past the beginning, just scroll to start
        targetScrollLeft = 0;
      } else if (idealScrollLeft >= maxScrollLeft) {
        // If centering would scroll past the end, scroll to max
        targetScrollLeft = maxScrollLeft;
      } else {
        // Center the button
        targetScrollLeft = idealScrollLeft;
      }

      // Always scroll for the last button, or if the button is not properly centered
      const needsScroll =
        isLastButton ||
        buttonLeftRelativeToWrapper < 0 ||
        buttonRightRelativeToWrapper > containerWidth ||
        Math.abs(categoryNavWrapper.scrollLeft - targetScrollLeft) > 5;

      if (needsScroll) {
        categoryNavWrapper.scrollTo({
          left: targetScrollLeft,
          behavior: 'smooth',
        });
      }
    };

    // Function to filter articles by category with GSAP animation
    const filterArticles = (category) => {
      // Kill any existing timeline for proper cleanup
      if (activeTimeline) {
        activeTimeline.kill();
        activeTimeline = null;
      }

      // Create arrays for visible and hidden articles
      const visibleArticles = [];
      const hiddenArticles = [];

      articles.forEach((article) => {
        const articleCategory = article.getAttribute('data-category');
        if (category === 'all' || articleCategory === category) {
          visibleArticles.push(article);
        } else {
          hiddenArticles.push(article);
        }
      });

      // Create master timeline - simple and snappy
      activeTimeline = gsap.timeline({
        onComplete: () => {
          // Clean up hidden articles after animation
          hiddenArticles.forEach((article) => {
            gsap.set(article, {
              position: 'absolute',
              visibility: 'hidden',
            });
          });
          activeTimeline = null;

          // Refresh ScrollTrigger after filtering changes page layout
          // This ensures all scroll-based animations work correctly with the new page height
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
          }
          // Alternative: Use the global utility if available
          if (typeof ScrollTriggerUtils !== 'undefined') {
            ScrollTriggerUtils.refresh();
          }
        },
      });

      // Phase 1: Exit ALL cards quickly (0.25s)
      activeTimeline.to(
        articles,
        {
          y: 30,
          opacity: 0,
          scale: 0.9,
          duration: 0.25,
          ease: 'power2.in',
          force3D: true,
          stagger: {
            amount: 0.08,
            from: 'start',
          },
        },
        0
      );

      // Phase 2: Set up the grid - position visible cards and hide others
      activeTimeline.call(() => {
        visibleArticles.forEach((article) => {
          gsap.set(article, {
            position: 'relative',
            visibility: 'visible',
            y: 30,
            opacity: 0,
            scale: 0.9,
          });
        });
        hiddenArticles.forEach((article) => {
          gsap.set(article, {
            position: 'absolute',
            visibility: 'hidden',
          });
        });
      });

      // Phase 3: Enter visible cards quickly (0.3s)
      activeTimeline.to(
        visibleArticles,
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: 'power2.out',
          force3D: true,
          stagger: {
            amount: 0.1,
            from: 'start',
          },
          clearProps: 'transform',
        },
        '+=0.05' // Tiny 50ms pause between exit and enter
      );
    };

    // Function to update active button
    const updateActiveButton = (activeButton) => {
      // Remove active class from all buttons
      categoryNavButtons.forEach((btn) => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
      });

      // Add active class to clicked button
      activeButton.classList.add('active');
      activeButton.setAttribute('aria-pressed', 'true');

      // Scroll active button to center
      scrollButtonToCenter(activeButton);
    };

    // Add click event listeners to buttons
    categoryNavButtons.forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();

        // Get category from button
        const category = button.getAttribute('data-category');

        // Update active button
        updateActiveButton(button);

        // Filter articles
        filterArticles(category);

        // Add click animation
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(
            button,
            { scale: 1 },
            {
              scale: 0.92,
              duration: 0.08,
              yoyo: true,
              repeat: 1,
              ease: 'power2.inOut',
            }
          );
        }
      });
    });

    // Initial setup - prepare all articles for GSAP animations
    articles.forEach((article) => {
      // Remove any CSS transitions - GSAP will handle all animations
      article.style.transition = 'none';
      article.style.position = 'relative';
      article.style.visibility = 'visible';

      // Set initial GSAP properties
      gsap.set(article, {
        opacity: 1,
        y: 0,
        scale: 1,
        clearProps: 'transform',
      });
    });

    // Check if content overflows and handle width accordingly
    const checkAndHandleOverflow = () => {
      if (!categoryNavWrapper) return;

      const buttonsContainer = categoryNavWrapper.querySelector(
        '.category-nav-buttons'
      );
      if (!buttonsContainer) return;

      // Check if we're on mobile (768px or less)
      const isMobile = window.innerWidth <= 768;

      if (isMobile) {
        // On mobile, always use full width
        categoryNavWrapper.classList.add('overflow');
        categoryNavWrapper.style.width = 'calc(100vw - 2rem)';
        return;
      }

      // On desktop, always remove overflow class first, then check if we need it
      categoryNavWrapper.classList.remove('overflow');
      categoryNavWrapper.style.width = 'fit-content';

      // Force a reflow to ensure the width change takes effect
      categoryNavWrapper.offsetWidth;

      // Wait a frame to let the DOM update, then check if scrolling is needed
      requestAnimationFrame(() => {
        const hasHorizontalScroll =
          categoryNavWrapper.scrollWidth > categoryNavWrapper.clientWidth;

        if (hasHorizontalScroll) {
          // Content overflows, use full width
          categoryNavWrapper.classList.add('overflow');
          categoryNavWrapper.style.width = 'calc(100vw - 2rem)';
        } else {
          // Content fits, keep fit-content
          categoryNavWrapper.classList.remove('overflow');
          categoryNavWrapper.style.width = 'fit-content';
        }
      });
    };

    // Debounced resize handler
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        checkAndHandleOverflow();
      }, 150);
    };

    // Check overflow on load and resize
    checkAndHandleOverflow();
    window.addEventListener('resize', handleResize);
  }
});

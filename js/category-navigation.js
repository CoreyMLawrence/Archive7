/**
 * Category Navigation and Filtering for Learn Page
 * Simple filtering system for article categories
 * Includes mobile scroll centering functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  initCategoryNavigation();

  function initCategoryNavigation() {
    const categoryNav = document.querySelector('.category-nav');
    const categoryNavWrapper = document.querySelector('.category-nav-wrapper');
    const categoryNavButtons = document.querySelectorAll('.category-nav-btn');
    const articles = document.querySelectorAll('.learn-post');

    if (!categoryNav || !categoryNavWrapper || !categoryNavButtons.length || !articles.length) {
      console.warn('Category navigation elements not found');
      return;
    }

    // Function to scroll active button to center (like pillar nav)
    const scrollButtonToCenter = (button) => {
      if (!categoryNavWrapper || !button) return;

      const buttonsContainer = categoryNavWrapper.querySelector('.category-nav-buttons');
      if (!buttonsContainer) return;

      // Get dimensions
      const wrapperRect = categoryNavWrapper.getBoundingClientRect();
      const containerWidth = wrapperRect.width;
      const totalScrollWidth = categoryNavWrapper.scrollWidth;
      const maxScrollLeft = totalScrollWidth - containerWidth;

      // Check if this is the last button
      const isLastButton = button === categoryNavButtons[categoryNavButtons.length - 1];

      // Calculate button position relative to the wrapper's scroll position
      const buttonRect = button.getBoundingClientRect();
      const buttonLeftRelativeToWrapper = buttonRect.left - wrapperRect.left;
      const buttonRightRelativeToWrapper = buttonLeftRelativeToWrapper + buttonRect.width;

      // Calculate where the button center currently is relative to wrapper
      const buttonCenterRelativeToWrapper = buttonLeftRelativeToWrapper + buttonRect.width / 2;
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

    // Function to filter articles by category
    const filterArticles = (category) => {
      articles.forEach((article) => {
        const articleCategory = article.getAttribute('data-category');
        
        if (category === 'all' || articleCategory === category) {
          // Show article with fade-in animation
          article.style.visibility = 'visible';
          article.style.position = 'relative';
          setTimeout(() => {
            article.style.opacity = '1';
            article.style.transform = 'translateY(0)';
          }, 10);
        } else {
          // Hide article with fade-out animation but keep space
          article.style.opacity = '0';
          article.style.transform = 'translateY(20px)';
          setTimeout(() => {
            article.style.visibility = 'hidden';
            article.style.position = 'absolute';
          }, 300);
        }
      });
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

    // Initial setup - show all articles
    articles.forEach((article) => {
      article.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      article.style.opacity = '1';
      article.style.transform = 'translateY(0)';
    });

    // Check if content overflows and handle width accordingly
    const checkAndHandleOverflow = () => {
      if (!categoryNavWrapper) return;

      const buttonsContainer = categoryNavWrapper.querySelector('.category-nav-buttons');
      if (!buttonsContainer) return;

      // Check if we're on mobile (768px or less)
      const isMobile = window.innerWidth <= 768;

      if (isMobile) {
        // On mobile, always use full width
        categoryNavWrapper.style.width = 'calc(100vw - 2rem)';
        return;
      }

      // On desktop, check if we need full width
      const hasHorizontalScroll = buttonsContainer.scrollWidth > buttonsContainer.clientWidth;
      const availableWidth = window.innerWidth - 64;
      const contentWidth = buttonsContainer.scrollWidth + 24;

      if (hasHorizontalScroll || contentWidth > availableWidth * 0.85) {
        categoryNavWrapper.style.width = 'calc(100vw - 2rem)';
      }
    };

    // Check overflow on load and resize
    checkAndHandleOverflow();
    window.addEventListener('resize', checkAndHandleOverflow);
  }
});

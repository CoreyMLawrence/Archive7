// Blog Post Interactive Features
// Optimized with proper cleanup and performance management

(function () {
  'use strict';

  // Store resources for cleanup
  const resources = {
    observers: [],
    eventListeners: [],
    timers: [],
  };

  /**
   * Add event listener with automatic cleanup tracking
   */
  function addTrackedListener(element, event, handler, options) {
    element.addEventListener(event, handler, options);
    resources.eventListeners.push({ element, event, handler, options });
  }

  /**
   * Throttle function for performance
   */
  function throttle(func, wait) {
    let timeout;
    let previous = 0;

    return function (...args) {
      const now = Date.now();
      const remaining = wait - (now - previous);

      if (remaining <= 0 || remaining > wait) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = now;
        func.apply(this, args);
      } else if (!timeout) {
        timeout = setTimeout(() => {
          previous = Date.now();
          timeout = null;
          func.apply(this, args);
        }, remaining);
        resources.timers.push(timeout);
      }
    };
  }

  /**
   * Debounce function for resize events
   */
  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
      resources.timers.push(timeout);
    };
  }

  // Reading Progress Bar
  function initReadingProgress() {
    const progressBar = document.getElementById('readingProgressBar');
    const postContent = document.querySelector('.post-content');

    if (!progressBar || !postContent) return;

    const updateProgress = throttle(() => {
      const contentTop = postContent.offsetTop;
      const contentHeight = postContent.offsetHeight;
      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;

      // Calculate progress
      const startScroll = contentTop - windowHeight / 2;
      const endScroll = contentTop + contentHeight - windowHeight / 2;
      const progress = Math.min(
        Math.max((scrollY - startScroll) / (endScroll - startScroll), 0),
        1
      );

      // Update progress bar
      progressBar.style.width = `${progress * 100}%`;
    }, 16); // ~60fps

    addTrackedListener(window, 'scroll', updateProgress, { passive: true });
  }

  // Copy Link to Clipboard
  function initCopyLink() {
    const copyButtons = document.querySelectorAll('.share-btn--copy');

    copyButtons.forEach((button) => {
      const handleClick = async function () {
        const url = this.getAttribute('data-url');

        try {
          await navigator.clipboard.writeText(url);

          // Show success feedback
          const originalHTML = this.innerHTML;
          this.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        `;
          this.classList.add('share-btn--copied');

          const timer = setTimeout(() => {
            this.innerHTML = originalHTML;
            this.classList.remove('share-btn--copied');
          }, 2000);
          resources.timers.push(timer);
        } catch (err) {
          console.error('Failed to copy link:', err);

          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = url;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.select();

          try {
            document.execCommand('copy');
            this.classList.add('share-btn--copied');
            const timer = setTimeout(() => {
              this.classList.remove('share-btn--copied');
            }, 2000);
            resources.timers.push(timer);
          } catch (err) {
            console.error('Fallback copy failed:', err);
          }

          document.body.removeChild(textArea);
        }
      };

      addTrackedListener(button, 'click', handleClick);
    });
  }

  // Add IDs to Headings for Anchor Links
  function initHeadingAnchors() {
    const content = document.querySelector('.post-content');
    if (!content) return;

    const headings = content.querySelectorAll('h2, h3');

    headings.forEach((heading) => {
      const text = heading.textContent.trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (id) {
        heading.id = id;

        // Add anchor link
        const anchor = document.createElement('a');
        anchor.href = `#${id}`;
        anchor.className = 'heading-anchor';
        anchor.setAttribute('aria-label', `Link to ${text}`);
        anchor.innerHTML = '#';
        heading.appendChild(anchor);
      }
    });
  }

  // Smooth Scroll for Anchor Links
  function initSmoothScroll() {
    const anchors = document.querySelectorAll('a[href^="#"]');

    anchors.forEach((anchor) => {
      const handleClick = function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();

          const offsetTop = target.offsetTop - 100; // Account for fixed header
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth',
          });

          // Update URL without jumping
          history.pushState(null, null, href);
        }
      };

      addTrackedListener(anchor, 'click', handleClick);
    });
  }

  // Lazy Load Images
  function initLazyImages() {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = entry.target;
              if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
              }
              observer.unobserve(img);
            }
          });
        },
        {
          rootMargin: '50px', // Start loading images 50px before they enter viewport
        }
      );

      document.querySelectorAll('img[data-src]').forEach((img) => {
        imageObserver.observe(img);
      });

      // Store observer for cleanup
      resources.observers.push(imageObserver);
    } else {
      // Fallback for older browsers
      document.querySelectorAll('img[data-src]').forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });
    }
  }

  // Sticky Sidebar
  function initStickySidebar() {
    const sidebar = document.querySelector('.post-sidebar__sticky');
    const mainContent = document.querySelector('.post-content');

    if (!sidebar || !mainContent) return;

    let sidebarTop = sidebar.offsetTop;
    let sidebarHeight = sidebar.offsetHeight;
    let mainContentBottom = mainContent.offsetTop + mainContent.offsetHeight;

    const updateSidebar = throttle(() => {
      const scrollY = window.scrollY;

      if (scrollY > sidebarTop - 100) {
        const maxScroll = mainContentBottom - sidebarHeight - 100;
        if (scrollY < maxScroll) {
          sidebar.style.position = 'fixed';
          sidebar.style.top = '100px';
        } else {
          sidebar.style.position = 'absolute';
          sidebar.style.top = `${mainContent.offsetHeight - sidebarHeight}px`;
        }
      } else {
        sidebar.style.position = 'static';
        sidebar.style.top = 'auto';
      }
    }, 16); // ~60fps

    addTrackedListener(window, 'scroll', updateSidebar, { passive: true });

    // Update dimensions on resize
    const handleResize = debounce(() => {
      sidebar.style.position = 'static';
      sidebar.style.top = 'auto';
      sidebarTop = sidebar.offsetTop;
      sidebarHeight = sidebar.offsetHeight;
      mainContentBottom = mainContent.offsetTop + mainContent.offsetHeight;
      updateSidebar();
    }, 250);

    addTrackedListener(window, 'resize', handleResize);
  }

  // Newsletter Form Submission
  function initNewsletterForm() {
    const forms = document.querySelectorAll('.newsletter-card__form');

    forms.forEach((form) => {
      const handleSubmit = async function (e) {
        e.preventDefault();

        const email = this.querySelector('input[name="email"]').value;
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        // Disable button during submission
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';

        try {
          // Replace with your actual API endpoint
          const response = await fetch('/api/newsletter', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
          });

          if (response.ok) {
            // Show success message
            this.innerHTML = `
            <div class="newsletter-success">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <p>Thank you for subscribing!</p>
            </div>
          `;
          } else {
            throw new Error('Subscription failed');
          }
        } catch (error) {
          console.error('Newsletter subscription error:', error);

          // Show error message
          const errorMsg = document.createElement('p');
          errorMsg.className = 'newsletter-error';
          errorMsg.textContent = 'Something went wrong. Please try again.';
          this.appendChild(errorMsg);

          // Re-enable button
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;

          // Remove error after 3 seconds
          const timer = setTimeout(() => errorMsg.remove(), 3000);
          resources.timers.push(timer);
        }
      };

      addTrackedListener(form, 'submit', handleSubmit);
    });
  }

  /**
   * Cleanup function
   * Remove all event listeners and observers
   */
  function cleanup() {
    // Clear all timers
    resources.timers.forEach((timer) => {
      if (timer) {
        clearTimeout(timer);
      }
    });

    // Disconnect all observers
    resources.observers.forEach((observer) => {
      if (observer && observer.disconnect) {
        observer.disconnect();
      }
    });

    // Remove all event listeners
    resources.eventListeners.forEach(({ element, event, handler, options }) => {
      element.removeEventListener(event, handler, options);
    });

    // Clear arrays
    resources.timers = [];
    resources.observers = [];
    resources.eventListeners = [];
  }

  /**
   * Initialize all features
   */
  function init() {
    initReadingProgress();
    initCopyLink();
    initHeadingAnchors();
    initSmoothScroll();
    initLazyImages();
    initStickySidebar();
    initNewsletterForm();

    // Initialize Prism for code highlighting if available
    if (typeof Prism !== 'undefined') {
      Prism.highlightAll();
    }
  }

  /**
   * Public API
   */
  window.BlogPost = {
    init: init,
    cleanup: cleanup,
  };

  // Initialize on DOM load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', cleanup);
})();

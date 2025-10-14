// Blog Post Interactive Features

// Reading Progress Bar
function initReadingProgress() {
  const progressBar = document.getElementById('readingProgressBar');
  const postContent = document.querySelector('.post-content');
  
  if (!progressBar || !postContent) return;
  
  window.addEventListener('scroll', () => {
    const contentTop = postContent.offsetTop;
    const contentHeight = postContent.offsetHeight;
    const windowHeight = window.innerHeight;
    const scrollY = window.scrollY;
    
    // Calculate progress
    const startScroll = contentTop - windowHeight / 2;
    const endScroll = contentTop + contentHeight - windowHeight / 2;
    const progress = Math.min(Math.max((scrollY - startScroll) / (endScroll - startScroll), 0), 1);
    
    // Update progress bar
    progressBar.style.width = `${progress * 100}%`;
  });
}

// Copy Link to Clipboard
function initCopyLink() {
  const copyButtons = document.querySelectorAll('.share-btn--copy');
  
  copyButtons.forEach(button => {
    button.addEventListener('click', async () => {
      const url = button.getAttribute('data-url');
      
      try {
        await navigator.clipboard.writeText(url);
        
        // Show success feedback
        const originalHTML = button.innerHTML;
        button.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        `;
        button.classList.add('share-btn--copied');
        
        setTimeout(() => {
          button.innerHTML = originalHTML;
          button.classList.remove('share-btn--copied');
        }, 2000);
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
          button.classList.add('share-btn--copied');
          setTimeout(() => button.classList.remove('share-btn--copied'), 2000);
        } catch (err) {
          console.error('Fallback copy failed:', err);
        }
        
        document.body.removeChild(textArea);
      }
    });
  });
}

// Add IDs to Headings for Anchor Links
function initHeadingAnchors() {
  const content = document.querySelector('.post-content');
  if (!content) return;
  
  const headings = content.querySelectorAll('h2, h3');
  
  headings.forEach(heading => {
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
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        
        const offsetTop = target.offsetTop - 100; // Account for fixed header
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
        
        // Update URL without jumping
        history.pushState(null, null, href);
      }
    });
  });
}

// Lazy Load Images
function initLazyImages() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          observer.unobserve(img);
        }
      });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  } else {
    // Fallback for older browsers
    document.querySelectorAll('img[data-src]').forEach(img => {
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
  
  const sidebarTop = sidebar.offsetTop;
  const sidebarHeight = sidebar.offsetHeight;
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const mainContentBottom = mainContent.offsetTop + mainContent.offsetHeight;
    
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
  });
}

// Newsletter Form Submission
function initNewsletterForm() {
  const forms = document.querySelectorAll('.newsletter-card__form');
  
  forms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = form.querySelector('input[name="email"]').value;
      const submitBtn = form.querySelector('button[type="submit"]');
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
          form.innerHTML = `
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
        form.appendChild(errorMsg);
        
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        
        // Remove error after 3 seconds
        setTimeout(() => errorMsg.remove(), 3000);
      }
    });
  });
}

// Initialize all features on DOM load
document.addEventListener('DOMContentLoaded', () => {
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
});

// Handle window resize for sticky sidebar
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Reset sticky sidebar on resize
    const sidebar = document.querySelector('.post-sidebar__sticky');
    if (sidebar) {
      sidebar.style.position = 'static';
      sidebar.style.top = 'auto';
      initStickySidebar();
    }
  }, 250);
});

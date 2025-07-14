// Related Properties UI Handler
// Handles scroll indicators and animations for the related properties section

class RelatedPropertiesUI {
  constructor() {
    this.scrollContainer = null;
    this.prevButton = null;
    this.nextButton = null;
    this.init();
  }

  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    this.scrollContainer = document.querySelector('.related-properties-scroll');
    this.prevButton = document.querySelector(
      '.related-properties-scroll-indicator.prev'
    );
    this.nextButton = document.querySelector(
      '.related-properties-scroll-indicator.next'
    );

    if (!this.scrollContainer) {
      console.log('📋 No related properties section found');
      return;
    }

    this.setupScrollIndicators();
    this.setupScrollBehavior();
    this.setupContactButtons();
    this.animateSection();
  }

  setupScrollIndicators() {
    if (!this.prevButton || !this.nextButton) return;

    // Show/hide scroll indicators based on scroll position
    const updateScrollIndicators = () => {
      const { scrollLeft, scrollWidth, clientWidth } = this.scrollContainer;

      // Show/hide prev button
      if (scrollLeft <= 0) {
        this.prevButton.classList.remove('visible');
      } else {
        this.prevButton.classList.add('visible');
      }

      // Show/hide next button
      if (scrollLeft >= scrollWidth - clientWidth - 1) {
        this.nextButton.classList.remove('visible');
      } else {
        this.nextButton.classList.add('visible');
      }
    };

    // Initial check
    updateScrollIndicators();

    // Listen for scroll events
    this.scrollContainer.addEventListener('scroll', updateScrollIndicators);

    // Handle window resize
    window.addEventListener('resize', updateScrollIndicators);

    // Setup button click handlers
    this.prevButton.addEventListener('click', () => {
      this.scrollContainer.scrollBy({
        left: -300,
        behavior: 'smooth',
      });
    });

    this.nextButton.addEventListener('click', () => {
      this.scrollContainer.scrollBy({
        left: 300,
        behavior: 'smooth',
      });
    });
  }

  setupScrollBehavior() {
    // Add smooth scrolling behavior
    this.scrollContainer.style.scrollBehavior = 'smooth';

    // Handle keyboard navigation
    this.scrollContainer.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.scrollContainer.scrollBy({
          left: -300,
          behavior: 'smooth',
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.scrollContainer.scrollBy({
          left: 300,
          behavior: 'smooth',
        });
      }
    });

    // Make scroll container focusable for keyboard navigation
    this.scrollContainer.setAttribute('tabindex', '0');
    this.scrollContainer.setAttribute('role', 'region');
    this.scrollContainer.setAttribute(
      'aria-label',
      'Related properties carousel'
    );
  }

  setupContactButtons() {
    // Handle contact button clicks in view more card
    const contactButtons = document.querySelectorAll(
      '.view-more-btn.contact-btn'
    );

    contactButtons.forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const propertyName = button.getAttribute('data-property');

        // Try to open the property contact modal first
        if (typeof window.openPropertyContactModal === 'function') {
          window.openPropertyContactModal();
        } else {
          // Fallback: try to trigger the contact modal trigger button
          const contactModalTrigger = document.getElementById(
            'contact-modal-trigger'
          );
          if (contactModalTrigger) {
            contactModalTrigger.click();
          } else {
            // Final fallback: scroll to contact form if modal not available
            const contactForm = document.querySelector(
              '.property-contact-form'
            );
            if (contactForm) {
              contactForm.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      });
    });
  }

  animateSection() {
    const section = document.querySelector('.related-properties-section');
    if (!section) return;

    // Create intersection observer for animation
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Animate section entrance
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';

            // Animate cards with stagger
            const cards = section.querySelectorAll('.related-property-card');
            cards.forEach((card, index) => {
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
              }, index * 100);
            });

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    // Set initial styles
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

    const cards = section.querySelectorAll('.related-property-card');
    cards.forEach((card) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    });

    // Start observing
    observer.observe(section);
  }
}

// Initialize when module is loaded
const relatedPropertiesUI = new RelatedPropertiesUI();

// Export for potential use in other modules
export { RelatedPropertiesUI };

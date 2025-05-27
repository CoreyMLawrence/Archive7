/**
 * Accordion component functionality
 */

import {
  contentHeights,
  openAccordionItem,
  animateMetrics,
  recalculateAllContentHeights,
} from './helpers.js';

/**
 * Scrolls an element into view with an offset for the fixed header
 * @param {HTMLElement} element - Element to scroll to
 */
function scrollToAccordionItem(element) {
  // Only scroll on mobile screens
  if (window.innerWidth >= 1050) return;

  // Account for header height (60px) plus tab navigation height
  const offset = 80;
  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth',
  });
}

/**
 * Initializes accordion components with event listeners and animations
 */
function initAccordion() {
  const accordionItems = document.querySelectorAll('.accordion-item');

  // Remove contentHeights cache for open/close animation, but keep for initial setup if needed
  accordionItems.forEach((item) => {
    const content = item.querySelector('.accordion-content');
    const inner = content.querySelector('.accordion-content-inner');
    // Set height to 0 initially for all except active
    if (!item.classList.contains('active')) {
      content.style.height = '0px';
    } else {
      content.style.height = 'auto';
    }
  });

  recalculateAllContentHeights();

  // Add a ScrollTrigger to apply that logic upon scrolling into view:
  ScrollTrigger.create({
    trigger: '.accordion-section',
    start: 'top 10%',
    once: true,
    onEnter: () => {
      if (accordionItems.length > 0) {
        const firstItem = accordionItems[0];
        openAccordionItem(firstItem);

        // Also show first image
        const images = document.querySelectorAll('.accordion-image');
        if (images.length > 0) {
          images[0].classList.add('active');
        }

        // Show first metric group
        const metricGroups = document.querySelectorAll('.metric-group');
        if (metricGroups.length > 0) {
          metricGroups[0].classList.add('active');
          animateMetrics(metricGroups[0]);
        }

        // Rotate the first chevron
        const firstIcon = firstItem.querySelector('.accordion-icon');
        gsap.to(firstIcon, {
          rotation: 180,
          duration: 0.6,
          ease: 'back.out(1.7)',
        });
      }
    },
  });

  // Add click handlers to all accordion headers
  document.querySelectorAll('.accordion-header').forEach((header) => {
    header.addEventListener('click', () => {
      const parent = header.closest('.accordion-item');
      const isActive = parent.classList.contains('active');
      const chevron = header.querySelector('.accordion-icon');

      // If clicking on already active tab, do nothing and return
      if (isActive) {
        return;
      }

      // Get the accordion container this item belongs to
      const accordionBox = parent.closest('.accordion-box');

      // First identify the currently active item within THIS accordion box
      const activeItem = accordionBox.querySelector('.accordion-item.active');
      const activeChevron = activeItem?.querySelector('.accordion-icon');
      const activeContent = activeItem?.querySelector('.accordion-content');

      // Find the index of this item within its accordion group
      const accordionItems = Array.from(
        accordionBox.querySelectorAll('.accordion-item')
      );
      const index = accordionItems.indexOf(parent);

      // Handle metrics groups for THIS tab only
      const metricGroups = accordionBox.querySelectorAll('.metric-group');
      metricGroups.forEach((group) => {
        group.classList.remove('active');
        gsap.set(group, { opacity: 0 }); // Ensure they stay hidden to prevent flashing
      });

      // Activate the corresponding metric group in the main metrics container
      if (metricGroups[index]) {
        metricGroups[index].classList.add('active');
      }

      // Handle mobile metrics visibility
      // Find mobile metric group in the previously active accordion item
      const activeMobileMetrics = activeItem?.querySelector(
        '.mobile-metric-group'
      );
      // Find mobile metric group in the current accordion item
      const currentMobileMetrics = parent.querySelector('.mobile-metric-group');

      // Create a single timeline for the synchronized animation with enhanced settings
      const tl = gsap.timeline({
        onComplete: () => {
          // After animation completes, scroll to the item on mobile
          if (window.innerWidth < 1050) {
            scrollToAccordionItem(parent);
          }
        },
      });

      // Animate the new item open
      const newContent = parent.querySelector('.accordion-content');
      const newText = parent.querySelector('.accordion-text');

      // --- Accordion Animation Logic ---
      // 1. Animate chevron open
      tl.to(
        chevron,
        {
          rotation: 180,
          duration: 0.4,
          ease: 'back.out(1.7)',
          force3D: true,
          immediateRender: true,
        },
        0
      );

      // 2. Animate active item closed
      if (activeItem) {
        tl.to(
          activeChevron,
          {
            rotation: 0,
            duration: 0.4,
            ease: 'power3.out',
            force3D: true,
            immediateRender: true,
          },
          0
        ).to(
          activeContent,
          {
            height: 0,
            opacity: 0,
            duration: 0.5,
            ease: 'power2.inOut',
            force3D: true,
            immediateRender: true,
            onComplete: () => {
              activeItem.classList.remove('active');
              activeContent.style.height = '0px';
            },
          },
          0
        );
      }

      // 3. Animate new content open (measure height live)
      tl.add(() => {
        parent.classList.add('active');
        // Set height to 0 first for animation
        newContent.style.height = '0px';
        newContent.style.opacity = '0';
        newContent.style.overflow = 'hidden';
      }, 0)
        .to(
          newContent,
          {
            height: newContent.querySelector('.accordion-content-inner').scrollHeight + 'px',
            opacity: 1,
            duration: 0.5,
            ease: 'power2.inOut',
            force3D: true,
            immediateRender: true,
            onComplete: () => {
              newContent.style.height = 'auto'; // Allow for dynamic content
              newContent.style.overflow = '';
            },
          },
          0
        )
        .to(
          newText,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
            force3D: true,
            immediateRender: true,
          },
          0.15
        )
        .call(
          () => {
            // Animate the desktop metrics
            animateMetrics(metricGroups[index]);

            // For mobile, we need to animate the metrics within the accordion
            if (window.innerWidth < 1050 && currentMobileMetrics) {
              // First make sure metrics are visible
              currentMobileMetrics.style.opacity = '1';
              currentMobileMetrics.style.visibility = 'visible';

              // Then animate the metrics using GSAP
              const values =
                currentMobileMetrics.querySelectorAll('.metric-value');
              const labels =
                currentMobileMetrics.querySelectorAll('.metric-label');
              const tagline =
                currentMobileMetrics.querySelector('.metric-tagline');

              gsap.fromTo(
                values,
                { opacity: 0, y: 20, scale: 0.9 },
                {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.6,
                  stagger: 0.1,
                  ease: 'back.out(1.2)',
                  force3D: true,
                  immediateRender: true,
                }
              );

              gsap.fromTo(
                labels,
                { opacity: 0, y: 10 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.5,
                  stagger: 0.08,
                  ease: 'power2.out',
                  delay: 0.2,
                  force3D: true,
                  immediateRender: true,
                }
              );

              if (tagline) {
                gsap.fromTo(
                  tagline,
                  { opacity: 0, y: 15 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    ease: 'power2.out',
                    delay: 0.3,
                    force3D: true,
                    immediateRender: true,
                  }
                );
              }
            }
          },
          [],
          0.2
        );

      // Force text visibility in the new active item
      if (newText) {
        // Apply styles directly to force visibility
        newText.style.opacity = '1';
        newText.style.transform = 'translateY(0)';
        newText.style.visibility = 'visible';
        newText.style.display = 'block';
      }
    });
  });

  // Handle window resize to recalculate heights and reopen the active item with a delay
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      recalculateAllContentHeights();
      accordionItems.forEach((item) => {
        if (item.classList.contains('active')) {
          // Re-measure and set height to auto for active items
          const content = item.querySelector('.accordion-content');
          content.style.height = content.querySelector('.accordion-content-inner').scrollHeight + 'px';
          setTimeout(() => {
            content.style.height = 'auto';
          }, 500); // After animation
        }
      });
    }, 150);
  });
}

export { initAccordion };

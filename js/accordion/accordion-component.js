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

  // Measure and store content heights
  accordionItems.forEach((item) => {
    const content = item.querySelector('.accordion-content');
    const inner = content.querySelector('.accordion-content-inner');
    contentHeights.set(content, inner.offsetHeight);
  });

  // Call the recalculate function during initialization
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

      // Start the animations - make sure to add the active class during animation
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

      // 2. If we have an active item, animate it closed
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
            onComplete: () => activeItem.classList.remove('active'),
          },
          0
        );
      }

      // 3. Animate the new content open
      tl.add(() => parent.classList.add('active'), 0) // Add class at the start
        .to(
          newContent,
          {
            height: contentHeights.get(newContent),
            opacity: 1,
            duration: 0.5,
            ease: 'power2.inOut',
            force3D: true,
            immediateRender: true,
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
            immediateRender: true, // Force immediate rendering for text elements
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
    // Clear any existing timeout to debounce the resize events
    clearTimeout(resizeTimeout);

    // Set a new timeout to delay the height recalculation
    resizeTimeout = setTimeout(() => {
      // First recalculate all content heights to get updated measurements
      recalculateAllContentHeights();

      // Then find and reopen each active accordion item
      accordionItems.forEach((item) => {
        if (item.classList.contains('active')) {
          // Apply the updated height to active items
          openAccordionItem(item);
        }
      });
    }, 150); // 150ms delay should be enough for DOM updates
  });
}

export { initAccordion };

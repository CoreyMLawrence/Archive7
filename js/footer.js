document.addEventListener('DOMContentLoaded', function () {
  // Set the current year in the copyright
  document.getElementById('current-year').textContent =
    new Date().getFullYear();

  // Initialize footer animations
  initFooterAnimations();
});

function initFooterAnimations() {
  if (typeof gsap === 'undefined') return;

  // Register ScrollTrigger plugin if available
  if (gsap.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Quick staggered animation for footer columns
  const footerColumns = document.querySelectorAll('.footer-column');

  gsap.set(footerColumns, { opacity: 0, y: 20 });

  // Create timeline for footer entrance animation - faster animation
  const footerTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.site-footer',
      start: 'top 85%',
      once: true,
    },
  });

  // Add fast staggered animations to timeline
  footerTimeline
    .to(footerColumns, {
      opacity: 1,
      y: 0,
      duration: 0.4, // Faster animation
      stagger: 0.08, // Quick stagger effect
      ease: 'power2.out',
    })
    .to(
      '.footer-bottom',
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
      },
      '-=0.2'
    );

  // Quick hover animations for links - replaced with more subtle premium effect
  const footerLinks = document.querySelectorAll(
    '.footer-links a, .footer-legal a'
  );

  footerLinks.forEach((link) => {
    // Remove the previous hover animations that changed colors with GSAP
    // Let CSS handle the premium hover effects instead
  });

  // Social icons hover animation - quicker and more subtle
  const socialLinks = document.querySelectorAll('.social-link');

  socialLinks.forEach((link) => {
    const icon = link.querySelector('i');

    // Create quicker hover animations
    link.addEventListener('mouseenter', () => {
      gsap.to(icon, {
        scale: 1.1, // Smaller scale effect
        duration: 0.2, // Faster
        ease: 'back.out(1.5)',
      });
    });

    link.addEventListener('mouseleave', () => {
      gsap.to(icon, {
        scale: 1,
        duration: 0.15, // Even faster out
        ease: 'power1.out',
      });
    });
  });
}

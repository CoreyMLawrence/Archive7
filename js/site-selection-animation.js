/**
 * Site Selection Video Animation
 * Controls video playback and content animation sequence
 */
document.addEventListener('DOMContentLoaded', function () {
  // Get references to the video and content elements
  const siteSelectionVideo = document.getElementById('site-selection-video');
  const contentFloating = document.querySelector('.service-content-floating');

  // Initially hide the content
  gsap.set(contentFloating, {
    opacity: 0,
    y: 50,
    boxShadow: '0 0px 0px rgba(0, 0, 0, 0)',
  });

  // Create a GSAP timeline
  const siteSelectionTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '#service-site-selection',
      start: 'top 70%', // Start when top of section hits 70% down the viewport
      end: 'bottom top',
      toggleActions: 'play none none none', // play, pause, resume, reverse, restart, reset, complete, none
      onEnter: () => {
        // Ensure video is playing when scrolled into view
        if (siteSelectionVideo.paused) {
          siteSelectionVideo.play();
        }
      },
    },
  });

  // Timeline sequence
  siteSelectionTimeline
    // Wait for the video to play for 2 seconds
    .to({}, { duration: 2 })
    // Then animate in the content container
    .to(contentFloating, {
      opacity: 1,
      y: 0,
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
      duration: 1.2,
      ease: 'power3.out',
    })
    // Optional: add a subtle bounce effect
    .to(contentFloating, {
      y: -5,
      duration: 0.3,
      ease: 'power1.inOut',
    })
    .to(contentFloating, {
      y: 0,
      duration: 0.2,
      ease: 'power1.out',
    });

  // Handle video reset when scrolling away
  ScrollTrigger.create({
    trigger: '#service-site-selection',
    start: 'top bottom',
    end: 'bottom top',
    onLeaveBack: () => {
      // Reset the video if scrolling back up past the section
      siteSelectionVideo.currentTime = 0;
    },
  });
});

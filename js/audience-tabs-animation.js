/**
 * Audience Tabs Animation v2 - optimized GSAP timeline with rAF batching.
 */

let audienceTabs, tabsWrapper, tabButtons, indicator, placeholder;
let isTouching = false;
let masterTL; // single GSAP timeline

// batch writes in rAF
function raf(fn) {
  requestAnimationFrame(fn);
}

function initAudienceTabs() {
  audienceTabs = document.querySelector('.audience-tabs');
  tabsWrapper = document.querySelector('.audience-tabs-wrapper');
  tabButtons = [...document.querySelectorAll('.audience-tab')];
  indicator = document.querySelector('.audience-indicator');
  const subtitle = document.querySelector('.contact-subtitle');
  if (!audienceTabs || !tabsWrapper || !subtitle) return;

  // insert placeholder
  placeholder = document.createElement('div');
  placeholder.className = 'audience-tabs-placeholder';
  audienceTabs.parentNode.insertBefore(placeholder, audienceTabs);

  // initial states
  audienceTabs.style.display = 'flex';
  audienceTabs.classList.remove('visible');
  tabsWrapper.classList.add('circle');
  gsap.set(tabsWrapper, {
    scale: 0,
    opacity: 0,
    width: '40px',
    height: '40px',
    borderRadius: '10rem',
  });
  gsap.set([...tabButtons, indicator], { opacity: 0 });

  const expandDur = 0.75;
  const gradientDur = expandDur * 0.75;
  const glowDur = gradientDur * 0.5;

  // Create a single master timeline for both directions
  masterTL = gsap.timeline({
    paused: true,
    defaults: { ease: 'power2.inOut' },
    onComplete: () =>
      raf(() => {
        if (masterTL.reversed()) {
          // exit complete
          audienceTabs.classList.remove('visible');
          placeholder.classList.remove('active');
        } else {
          // entry complete: ensure labels & indicator are visible
          gsap.set([...tabButtons, indicator], {
            opacity: 1,
            overwrite: 'auto',
          });
          setIndicator();
        }
      }),
  });

  // Build the timeline (entry sequence)
  masterTL
    // First fade in the circle
    .to(tabsWrapper, {
      scale: 1,
      opacity: 1,
      duration: 0.4,
      ease: 'back.out(1.7)',
    })
    .to({}, { duration: 0.15 })
    // Expand the container and hide content immediately
    .to(
      tabsWrapper,
      {
        width: 'auto',
        height: 'auto',
        borderRadius: '3rem',
        duration: expandDur,
        onStart: () => {
          // hide content during expansion
          gsap.set([...tabButtons, indicator], {
            opacity: 0,
            overwrite: 'auto',
          });
          tabsWrapper.classList.remove('circle');
          tabsWrapper.classList.add('expanded');
        },
        onReverseStart: () => {
          // hide content during contraction
          gsap.set([...tabButtons, indicator], {
            opacity: 0,
            overwrite: 'auto',
          });
          tabsWrapper.classList.add('circle');
          tabsWrapper.classList.remove('expanded');
        },
      },
      'expand'
    )
    // Fade gradient & glow (entry only)
    .to(
      audienceTabs,
      {
        '--tab-glow-opacity': 0,
        '--tab-glow-spread': '0px',
        duration: glowDur,
      },
      '<'
    )
    .to(
      audienceTabs,
      {
        '--tab-bg-opacity': 0,
        duration: gradientDur,
      },
      '<+=0.1'
    )
    // Reveal content and animate indicator together
    .to(
      tabButtons,
      {
        opacity: 1,
        duration: 0.25,
        overwrite: 'auto',
        ease: 'power2.out',
        onReverseStart: () => {
          /* Content fade out is faster */
        },
      },
      '<'
    )
    .call(setIndicator, null, '<')
    .to(
      indicator,
      {
        opacity: 1,
        duration: 0.15,
        overwrite: 'auto',
        ease: 'power2.out',
      },
      '<'
    );

  // Touch handlers
  document.addEventListener(
    'touchstart',
    () => {
      isTouching = true;
      masterTL.pause();
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    () => {
      isTouching = false;
      masterTL.play();
    },
    { passive: true }
  );

  // ScrollTrigger with resilient direction handling
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({
    trigger: document.querySelector('.contact-subtitle'),
    start: 'top 80%',
    end: 'bottom 30%',
    toggleActions: 'play none none reverse',
    anticipatePin: 1,
    markers: false,
    onEnter: () =>
      raf(() => {
        audienceTabs.classList.add('visible');
        placeholder.classList.add('active');
        // trigger glow on wrapper via CSS vars
        audienceTabs.style.setProperty('--tab-glow-spread', '15px');
        audienceTabs.style.setProperty('--tab-glow-opacity', '1');
        masterTL.play(0);
      }),
    onLeaveBack: () =>
      raf(() => {
        // fade out tabs and indicator first
        gsap.to([...tabButtons, indicator], {
          opacity: 0,
          duration: 0.15,
          ease: 'power1.in',
          overwrite: 'auto',
          onComplete: () => {
            // slight pause before closing container
            gsap.delayedCall(0.1, () => masterTL.reverse());
          },
        });
      }),
  });
}

// position the indicator under the active tab
function setIndicator() {
  if (isTouching) return;
  raf(() => {
    const active =
      document.querySelector('.audience-tab.active') || tabButtons[0];
    const aR = active.getBoundingClientRect();
    const wR = tabsWrapper.getBoundingClientRect();
    gsap.set(indicator, {
      width: aR.width,
      x: aR.left - wR.left - 4,
    });
  });
}

document.addEventListener('DOMContentLoaded', initAudienceTabs);

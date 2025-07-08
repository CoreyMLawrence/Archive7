/**
 * Mobile Menu — refactored v1.2
 * -------------------------------------------------------------
 * • Fixes: dropdown-row hover + click behaviour.
 *   - Hovering entire <li> now forwards to the dropdown trigger *and* its
 *     text span, ensuring CSS ‘hover’ styling appears.
 *   - Clicking anywhere inside a dropdown <li> (but outside the dropdown
 *     panel) toggles the dropdown instead of closing the whole menu.
 * -------------------------------------------------------------
 */

/* global gsap */

const MobileMenu = (() => {
  /* ─── Config & State ─────────────────────────────────────────────── */
  const cfg = {
    closedHeight: 'calc(40px + 1rem)',
    openFallback: 420,
    closedZ: 996,
    openZ: 9999,
    closedBg: 'var(--pure-black)',
    openBg: 'rgba(0,0,0,0.95)',
    transition: 500, // ms (keep in‑sync with CSS)
  };

  const state = { open: false };

  /* ─── Cached DOM ─────────────────────────────────────────────────── */
  const el = {};

  /* ─── Utilities ──────────────────────────────────────────────────── */
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const contactFallback = () => {
    if (el.menuHidden.querySelector('a[href*="contact"]')) return;
    const ul = el.menuHidden.querySelector('ul');
    if (!ul) return;
    const li = document.createElement('li');
    li.className = 'mobile-nav-item';
    li.innerHTML = '<a class="full-width" href="/#contact">CONTACT US</a>';
    ul.appendChild(li);
  };

  /* ─── Height helpers ─────────────────────────────────────────────── */
  const applyHeight = (h) => (el.menu.style.height = `${h}px`);

  const recalcHeight = () => {
    el.menuHidden.style.maxHeight = 'none';
    el.menuHidden.style.height = 'auto';
    void el.menuHidden.offsetHeight; // force reflow

    const base = 60,
      pad = 40;
    const content = el.menuHidden.scrollHeight;
    const vp = window.innerHeight * 0.95;
    const total = base + content + pad;

    if (total <= vp) {
      applyHeight(total);
      el.menuHidden.style.overflowY = 'visible';
    } else {
      applyHeight(vp);
      el.menuHidden.style.maxHeight = `${vp - base - 20}px`;
      el.menuHidden.style.overflowY = 'auto';
    }
    el.menuHidden.style.opacity = '1';
  };

  /* ─── Open / Close ───────────────────────────────────────────────── */
  const open = () => {
    state.open = true;
    el.menu.style.zIndex = cfg.openZ;
    el.menu.style.backgroundColor = cfg.openBg;
    applyHeight(cfg.openFallback);
    el.menuHidden.style.display = 'block';
    setTimeout(recalcHeight, 10);
    el.arrowTl.play();
  };

  const close = () => {
    state.open = false;
    el.menuHidden.style.opacity = '0';
    applyHeight(parseInt(cfg.closedHeight, 10) || 60);
    el.menu.style.backgroundColor = cfg.closedBg;
    setTimeout(() => {
      el.menuHidden.style.display = 'none';
      el.menu.style.zIndex = cfg.closedZ;
    }, cfg.transition);
    el.arrowTl.reverse();
  };

  const toggle = (force) => ((force ?? !state.open) ? open() : close());

  /* ─── Click Handling (event‑delegation) ─────────────────────────── */
  const handleHiddenClick = (e) => {
    const li = e.target.closest('li.mobile-nav-item');
    if (!li) return;

    // Ignore clicks inside dropdown content itself
    if (e.target.closest('.mobile-dropdown-content')) return;

    const isDropdown = li.classList.contains('has-dropdown');

    if (!isDropdown) {
      const a = li.querySelector('a');
      if (a) window.location.href = a.href;
      close();
      return;
    }
    // Dropdown row: toggle trigger (and prevent menu close)
    const trigger = li.querySelector('.mobile-dropdown-trigger');
    if (trigger) trigger.click();
  };

  /* ─── Hover proxy (li ➜ trigger/anchor) ─────────────────────────── */
  const hoverProxyMap = new Map();

  const initHoverProxy = () => {
    $$('#menu-hidden li.mobile-nav-item').forEach((li) => {
      const trigger = li.classList.contains('has-dropdown')
        ? li.querySelector('.mobile-dropdown-trigger')
        : li.querySelector('a');
      if (!trigger) return;
      const textSpan = trigger.querySelector('.mobile-dropdown-trigger');

      const add = () => {
        trigger.classList.add('hover');
        textSpan && textSpan.classList.add('hover');
      };
      const remove = () => {
        trigger.classList.remove('hover');
        textSpan && textSpan.classList.remove('hover');
      };

      // Store the functions for this li element
      hoverProxyMap.set(li, { add, remove });

      li.addEventListener('mouseenter', () => {
        if (!li.classList.contains('dropdown-open')) add();
      });
      li.addEventListener('mouseleave', remove);
    });
  };

  const updateHoverState = (li) => {
    const hoverFunctions = hoverProxyMap.get(li);
    if (!hoverFunctions) return;

    // If dropdown is open, remove hover. If closed, add hover (if mouse is over)
    if (li.classList.contains('dropdown-open')) {
      hoverFunctions.remove();
    } else if (li.matches(':hover')) {
      hoverFunctions.add();
    }
  };

  /* ─── Outside click / scroll ─────────────────────────────────────── */
  const clickOutside = (e) => {
    if (
      state.open &&
      !el.menu.contains(e.target) &&
      !el.menuHidden.contains(e.target)
    )
      close();
  };

  const onScroll = () => state.open && close();

  /* ─── Public init ────────────────────────────────────────────────── */
  const init = () => {
    if (init.done) return;

    Object.assign(el, {
      menu: document.querySelector('#mobile-menu'),
      indicator: document.querySelector('#menu-indicator-down'),
      menuHidden: document.querySelector('#menu-hidden'),
    });
    if (!el.menu || !el.indicator || !el.menuHidden)
      return console.warn('MobileMenu: elements missing');

    // Base styles
    Object.assign(el.menu.style, {
      height: cfg.closedHeight,
      zIndex: cfg.closedZ,
      backgroundColor: cfg.closedBg,
    });
    Object.assign(el.menuHidden.style, { display: 'none', opacity: '0' });

    // GSAP arrow
    el.arrowTl = gsap.timeline({ paused: true }).to(el.indicator, {
      duration: 0.4,
      rotation: -180,
      ease: 'power2.inOut',
      transformOrigin: '50% 50%',
    });

    contactFallback();
    initHoverProxy();

    /* Bind events */
    el.menu.addEventListener('click', (evt) => {
      // Only toggle when clicking the bar itself, NOT inside hidden menu
      if (evt.target.closest('#menu-hidden')) return;
      if (
        evt.target.closest('.cta-mobile') ||
        evt.target.closest('.email-button-container') ||
        evt.target.closest('.mobile-dropdown-trigger') ||
        evt.target.closest('.mobile-dropdown-content')
      )
        return;
      toggle();
    });

    el.menuHidden.addEventListener('click', handleHiddenClick);
    document.addEventListener('click', clickOutside);
    window.addEventListener('scroll', onScroll);

    init.done = true;
  };

  /* ─── External API ──────────────────────────────────────────────── */
  const updateHeight = () => state.open && setTimeout(recalcHeight, 100);

  return { init, updateHeight, updateHoverState };
})();

/* -------------------------------------------------------------------
 * Safe initialisation for dynamic vs static headers
 * ------------------------------------------------------------------- */
(() => {
  let ran = false;
  const boot = () => {
    if (!ran) {
      MobileMenu.init();
      ran = true;
    }
  };
  document.addEventListener('headerLoaded', () => setTimeout(boot, 100));
  document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 300));
})();

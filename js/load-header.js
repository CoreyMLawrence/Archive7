// Load header content dynamically (drop-in replacement)
(function () {
  // Utility: build all ancestor base paths for a given URL
  function buildAncestorBases(urlObj) {
    const u =
      urlObj instanceof URL
        ? urlObj
        : new URL(String(urlObj), window.location.href);
    const parts = u.pathname.split('/').filter(Boolean);
    const bases = [];

    for (let i = parts.length; i >= 0; i--) {
      const basePath = '/' + parts.slice(0, i).join('/') + (i === 0 ? '' : '/');
      bases.push(u.origin + basePath);
    }

    if (!bases.includes(u.origin + '/')) bases.push(u.origin + '/');

    return [...new Set(bases)];
  }

  // Utility: find the script element for this file if possible
  function findThisScript() {
    if (document.currentScript && document.currentScript.src) {
      return document.currentScript.src;
    }

    const scripts = Array.from(document.getElementsByTagName('script'))
      .map((s) => s.src)
      .filter(Boolean);

    const hintNames = ['load-header', 'header-loader', 'header', 'nav'];
    const match = scripts.find((src) =>
      hintNames.some((hint) => src.includes(hint))
    );

    return match || scripts[scripts.length - 1] || '';
  }

  // Utility: attempt to fetch a URL with a timeout
  async function fetchWithTimeout(resource, options = {}) {
    const { timeout = 8000 } = options;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
      const resp = await fetch(resource, {
        ...options,
        signal: controller.signal,
      });
      return resp;
    } finally {
      clearTimeout(id);
    }
  }

  // Try a list of candidate URLs, return the first that responds OK with HTML
  async function findFirstAvailable(urls) {
    for (const url of urls) {
      try {
        const resp = await fetchWithTimeout(url, { method: 'GET' });
        if (resp.ok) {
          const ct = (resp.headers.get('content-type') || '').toLowerCase();
          if (
            ct.includes('text/html') ||
            ct.includes('application/xhtml') ||
            ct === ''
          ) {
            const text = await resp.text();
            return { url, html: text };
          }
        }
      } catch (_e) {
        // try next
      }
    }
    throw new Error('No header.html found in components folders');
  }

  // Build candidate header URLs from document and script locations
  function buildHeaderCandidates() {
    const candidates = [];

    // From document location
    const docBases = buildAncestorBases(new URL(window.location.href));
    docBases.forEach((b) => {
      candidates.push(b + 'components/header.html');
    });

    // From script location (for remote or nested hosting)
    const scriptSrc = findThisScript();
    if (scriptSrc) {
      try {
        const sUrl = new URL(scriptSrc, window.location.href);
        const scriptBases = buildAncestorBases(sUrl);
        scriptBases.forEach((b) => {
          const candidate = b + 'components/header.html';
          if (!candidates.includes(candidate)) {
            candidates.push(candidate);
          }
        });
      } catch {
        // ignore
      }
    }

    // Put cached working URLs first if available
    try {
      const cacheKey = 'headerCandidateCache';
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached) && cached.length) {
        const seen = new Set();
        const ordered = [];

        // cached first
        for (const u of cached) {
          if (!seen.has(u)) {
            seen.add(u);
            ordered.push(u);
          }
        }
        // then the rest
        for (const u of candidates) {
          if (!seen.has(u)) {
            seen.add(u);
            ordered.push(u);
          }
        }
        return ordered;
      }
    } catch {
      // ignore storage issues
    }

    return candidates;
  }

  // Cache a working header URL for faster future loads
  function cacheWorkingUrl(url) {
    try {
      const cacheKey = 'headerCandidateCache';
      const existing = JSON.parse(sessionStorage.getItem(cacheKey) || '[]');
      const next = [url, ...existing.filter((u) => u !== url)].slice(0, 8);
      sessionStorage.setItem(cacheKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  // Decide if an href is likely a static asset (not a nav route)
  function isAssetHref(href) {
    if (!href) return false;
    if (href.startsWith('/assets')) return true;
    if (href.startsWith('/images')) return true;
    if (href.startsWith('/sanity-images')) return true;
    return /\.(png|jpe?g|webp|gif|svg|ico|css|js|map|woff2?|ttf|eot)(\?|#|$)/i.test(
      href
    );
  }

  // Make URLs inside the loaded header HTML absolute in a safe way
  function absolutizeUrls(container, headerUrl) {
    const base = new URL(headerUrl);

    // Resolve for src attributes (images, scripts, etc)
    const resolveSrc = (val) => {
      if (!val) return val;
      const trimmed = val.trim();

      if (
        trimmed.startsWith('#') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('tel:') ||
        trimmed.startsWith('javascript:') ||
        /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
      ) {
        return trimmed;
      }

      // Root relative src: anchor to header origin
      if (trimmed.startsWith('/')) {
        try {
          return new URL(trimmed, base.origin).href;
        } catch {
          return trimmed;
        }
      }

      // Relative src: resolve against header file location
      try {
        return new URL(trimmed, base).href;
      } catch {
        return trimmed;
      }
    };

    // Resolve for href attributes with nav vs asset handling
    const resolveHref = (val) => {
      if (!val) return val;
      const trimmed = val.trim();

      if (
        trimmed.startsWith('#') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('tel:') ||
        trimmed.startsWith('javascript:') ||
        /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
      ) {
        return trimmed;
      }

      if (trimmed.startsWith('/')) {
        // If it looks like an asset path, bind to header origin (for logos, etc)
        if (isAssetHref(trimmed)) {
          try {
            return new URL(trimmed, base.origin).href;
          } catch {
            return trimmed;
          }
        }
        // Otherwise treat as site nav root link and leave as is
        return trimmed;
      }

      // Relative href: resolve against header file location
      try {
        return new URL(trimmed, base).href;
      } catch {
        return trimmed;
      }
    };

    // src
    container.querySelectorAll('[src]').forEach((el) => {
      const next = resolveSrc(el.getAttribute('src'));
      if (next) el.setAttribute('src', next);
    });

    // href
    container.querySelectorAll('[href]').forEach((el) => {
      const next = resolveHref(el.getAttribute('href'));
      if (next) el.setAttribute('href', next);
    });

    // srcset for responsive images and sources
    container.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
      const srcset = el.getAttribute('srcset');
      if (!srcset) return;

      const parts = srcset
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((entry) => {
          const [url, descriptor] = entry.split(/\s+/, 2);
          const resolved = resolveSrc(url);
          return descriptor ? `${resolved} ${descriptor}` : resolved;
        });

      el.setAttribute('srcset', parts.join(', '));
    });
  }

  // Main loader
  async function loadHeader() {
    const headerPlaceholder = document.getElementById('header-placeholder');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!headerPlaceholder || !mobileMenu) return;

    let result;
    try {
      const candidates = buildHeaderCandidates();
      result = await findFirstAvailable(candidates);
      cacheWorkingUrl(result.url);
    } catch (e) {
      console.error('Error locating header.html in components folders:', e);
      return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = result.html;

    // Normalize asset and link URLs based on where header.html was found
    absolutizeUrls(tempDiv, result.url);

    const desktopHeader = tempDiv.querySelector('.desktop-header');
    if (desktopHeader) {
      headerPlaceholder.innerHTML = desktopHeader.innerHTML;
    }

    const mobileMenuContent = tempDiv.querySelector('.mobile-menu');
    if (mobileMenuContent) {
      mobileMenu.innerHTML = mobileMenuContent.innerHTML;
    }

    const event = new CustomEvent('headerLoaded', {
      detail: { source: result.url },
    });
    document.dispatchEvent(event);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeader);
  } else {
    loadHeader();
  }
})();

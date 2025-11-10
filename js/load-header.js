// Load header content dynamically (drop-in replacement)
// Robustly resolves /components/header.html by walking up ancestor paths
// Works from any directory depth and supports remote-hosted scripts
(function () {
  // Utility: build all ancestor base paths for a given URL
  function buildAncestorBases(urlObj) {
    // Ensure we are working with a URL object
    const u =
      urlObj instanceof URL
        ? urlObj
        : new URL(String(urlObj), window.location.href);
    const parts = u.pathname.split('/').filter(Boolean); // no empty
    const bases = [];
    // Add each ancestor directory from deepest to root
    for (let i = parts.length; i >= 0; i--) {
      const basePath = '/' + parts.slice(0, i).join('/') + (i === 0 ? '' : '/');
      bases.push(u.origin + basePath);
    }
    // Ensure root exists
    if (!bases.includes(u.origin + '/')) bases.push(u.origin + '/');
    // Deduplicate while preserving order
    return [...new Set(bases)];
  }

  // Utility: find the script element for this file if possible
  function findThisScript() {
    // Prefer currentScript if available at execution time
    if (document.currentScript && document.currentScript.src) {
      return document.currentScript.src;
    }
    // Fallback: try to locate a script that looks like this loader
    const candidates = Array.from(document.getElementsByTagName('script'))
      .map((s) => s.src)
      .filter(Boolean);
    // Heuristics: look for common names
    const hintNames = ['load-header', 'header-loader', 'header', 'nav'];
    const match = candidates.find((src) =>
      hintNames.some((hint) => src.includes(hint))
    );
    return match || candidates[candidates.length - 1] || '';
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

  // Utility: try a list of candidate URLs, return the first that responds OK
  async function findFirstAvailable(urls) {
    for (const url of urls) {
      try {
        const resp = await fetchWithTimeout(url, { method: 'GET' });
        if (resp.ok) {
          const ct = resp.headers.get('content-type') || '';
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
        // ignore and try next
      }
    }
    throw new Error('No header.html found in components folder up the tree');
  }

  // Utility: absolutize relative URLs inside loaded HTML against the header file URL
  function absolutizeUrls(container, headerUrl) {
    const base = new URL(headerUrl);

    // Helper to resolve a single URL value
    const resolveVal = (val) => {
      if (!val) return val;
      const trimmed = val.trim();
      if (
        trimmed.startsWith('#') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('tel:') ||
        trimmed.startsWith('javascript:') ||
        /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) // absolute with scheme
      ) {
        return trimmed; // leave as is
      }
      if (trimmed.startsWith('//') || trimmed.startsWith('/')) {
        return trimmed; // protocol or root absolute, leave
      }
      try {
        return new URL(trimmed, base).href;
      } catch {
        return trimmed;
      }
    };

    // src and href
    container.querySelectorAll('[src]').forEach((el) => {
      el.setAttribute('src', resolveVal(el.getAttribute('src')));
    });
    container.querySelectorAll('[href]').forEach((el) => {
      el.setAttribute('href', resolveVal(el.getAttribute('href')));
    });

    // srcset for responsive images
    container.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
      const srcset = el.getAttribute('srcset');
      if (!srcset) return;
      const parts = srcset
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((entry) => {
          const [url, descriptor] = entry.split(/\s+/, 2);
          const abs = resolveVal(url);
          return descriptor ? `${abs} ${descriptor}` : abs;
        });
      el.setAttribute('srcset', parts.join(', '));
    });
  }

  // Compose candidate header URLs
  function buildHeaderCandidates() {
    const candidates = [];

    // 1) Search from the document location up the path
    const docBases = buildAncestorBases(new URL(window.location.href));
    docBases.forEach((b) => candidates.push(b + 'components/header.html'));

    // 2) If the script is hosted elsewhere or nested, try from its location up too
    const scriptSrc = findThisScript();
    if (scriptSrc) {
      try {
        const sUrl = new URL(scriptSrc, window.location.href);
        const scriptBases = buildAncestorBases(sUrl);
        scriptBases.forEach((b) => {
          const candidate = b + 'components/header.html';
          if (!candidates.includes(candidate)) candidates.push(candidate);
        });
      } catch {
        // ignore malformed script src
      }
    }

    // 3) Optional cached hit goes to the front
    try {
      const cacheKey = 'headerCandidateCache';
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const arr = JSON.parse(cached);
        if (Array.isArray(arr)) {
          // Put cached first while keeping uniqueness
          const set = new Set(arr.concat(candidates));
          return arr
            .concat(candidates.filter((c) => !arr.includes(c)))
            .filter((c) => set.has(c));
        }
      }
    } catch {
      // storage not available
    }

    return candidates;
  }

  // Persist a working header URL for faster future loads
  function cacheWorkingUrl(url) {
    try {
      const cacheKey = 'headerCandidateCache';
      const existing = JSON.parse(sessionStorage.getItem(cacheKey) || '[]');
      const next = [url, ...existing.filter((u) => u !== url)].slice(0, 8);
      sessionStorage.setItem(cacheKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  // Main loader
  async function loadHeader() {
    const headerPlaceholder = document.getElementById('header-placeholder');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!headerPlaceholder || !mobileMenu) return;

    // Build the candidate list and find the first available header
    let result;
    try {
      const candidates = buildHeaderCandidates();
      result = await findFirstAvailable(candidates);
      cacheWorkingUrl(result.url);
    } catch (e) {
      console.error('Error locating header.html in components folders:', e);
      return;
    }

    // Parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = result.html;

    // Ensure asset links inside the header resolve correctly
    absolutizeUrls(tempDiv, result.url);

    // Extract desktop header content
    const desktopHeader = tempDiv.querySelector('.desktop-header');
    if (desktopHeader) {
      headerPlaceholder.innerHTML = desktopHeader.innerHTML;
    }

    // Extract mobile menu content
    const mobileMenuContent = tempDiv.querySelector('.mobile-menu');
    if (mobileMenuContent) {
      mobileMenu.innerHTML = mobileMenuContent.innerHTML;
    }

    // Fire event to signal completion
    const event = new CustomEvent('headerLoaded', {
      detail: { source: result.url },
    });
    document.dispatchEvent(event);
  }

  // Load header as soon as possible
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeader);
  } else {
    loadHeader();
  }
})();

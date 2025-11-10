// Load header content dynamically (drop-in replacement)
// Resolves /components/header.html from any directory depth,
// and rebases logo and nav links to the correct root based on that location.
(function () {
  // Build all ancestor base URLs for a given URL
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

    if (!bases.includes(u.origin + '/')) {
      bases.push(u.origin + '/');
    }

    return [...new Set(bases)];
  }

  // Try to identify this loader script's src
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

  // Fetch with timeout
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

  // Try candidates in order, return first successful { url, html }
  async function findFirstAvailable(urls) {
    for (const url of urls) {
      try {
        const resp = await fetchWithTimeout(url, { method: 'GET' });
        if (resp && resp.ok) {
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
      } catch {
        // ignore and continue
      }
    }
    throw new Error('No header.html found in any candidate components folder');
  }

  // Normalize relative URLs in the loaded HTML against the header file URL
  function absolutizeUrls(container, headerUrl) {
    const base = new URL(headerUrl);

    const resolveVal = (val) => {
      if (!val) return val;
      const trimmed = val.trim();

      // Ignore anchors and special schemes
      if (
        trimmed.startsWith('#') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('tel:') ||
        trimmed.startsWith('javascript:')
      ) {
        return trimmed;
      }

      // Absolute with scheme or protocol relative or root relative: leave as is here
      if (
        /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) ||
        trimmed.startsWith('//') ||
        trimmed.startsWith('/')
      ) {
        return trimmed;
      }

      try {
        return new URL(trimmed, base).href;
      } catch {
        return trimmed;
      }
    };

    // src and href
    container.querySelectorAll('[src]').forEach((el) => {
      const orig = el.getAttribute('src');
      el.setAttribute('src', resolveVal(orig));
    });

    container.querySelectorAll('[href]').forEach((el) => {
      const orig = el.getAttribute('href');
      el.setAttribute('href', resolveVal(orig));
    });

    // srcset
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

  // Compute the "site root" based on the resolved header.html URL.
  // Assumes /components is directly under the site root:
  // - If header is at /components/header.html            -> site root is /
  // - If header is at /subsite/components/header.html    -> site root is /subsite/
  function getSiteRootFromHeaderUrl(headerUrl) {
    const url = new URL(headerUrl);
    const segments = url.pathname.split('/').filter(Boolean);
    const componentsIndex = segments.lastIndexOf('components');

    if (componentsIndex > -1) {
      const rootSegments = segments.slice(0, componentsIndex);
      const rootPath =
        rootSegments.length > 0 ? '/' + rootSegments.join('/') + '/' : '/';
      return url.origin + rootPath;
    }

    // Fallback to origin root if no explicit components match
    return url.origin + '/';
  }

  // Ensure trailing slash on siteRoot for safe concatenation
  function normalizeSiteRoot(siteRoot) {
    if (!siteRoot.endsWith('/')) {
      return siteRoot + '/';
    }
    return siteRoot;
  }

  // Rebase logo and any sanity-images paths to use the computed site root.
  // sanity-images is at the same level as components.
  function rebaseSanityImages(container, siteRoot) {
    const root = normalizeSiteRoot(siteRoot);

    const imgs = container.querySelectorAll('img[src]');
    imgs.forEach((img) => {
      const src = img.getAttribute('src');
      if (!src) return;

      if (src.startsWith('/sanity-images/')) {
        img.src = root + src.replace(/^\//, '');
      } else if (src.startsWith('sanity-images/')) {
        img.src = root + src;
      }
    });
  }

  // Rebase navigation links so that root-slash links point relative to the detected site root.
  // This keeps anchors and internal pages correct when the site is served from a subdirectory.
  function rebaseNavLinks(container, siteRoot) {
    const root = normalizeSiteRoot(siteRoot);

    const links = container.querySelectorAll('a[href]');
    links.forEach((link) => {
      const hrefAttr = link.getAttribute('href');
      if (!hrefAttr) return;

      // Keep original attribute string (not the fully resolved link.href)
      const href = hrefAttr.trim();

      // External links or protocol-relative links: leave alone
      if (
        /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(href) ||
        href.startsWith('//') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:')
      ) {
        return;
      }

      // Pure home link "/"
      if (href === '/') {
        link.href = root;
        return;
      }

      // Root anchored sections like "/#solution"
      if (href.startsWith('/#')) {
        link.href = root.replace(/\/$/, '') + href;
        return;
      }

      // Internal pages like "/properties" etc, without file extension
      if (
        href.startsWith('/') &&
        !href.includes('.') &&
        !href.startsWith('/sanity-images/')
      ) {
        const relative = href.slice(1); // drop leading slash
        link.href = root + relative;
        return;
      }

      // For anything else starting with "/" that looks like an asset (has a dot), we leave as-is,
      // since those paths are already being handled separately where needed.
    });
  }

  // Use sessionStorage to remember successful header URL candidates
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

  // Build list of candidate header URLs based on page URL and script URL
  function buildHeaderCandidates() {
    const candidates = [];

    // From document location
    const docBases = buildAncestorBases(new URL(window.location.href));
    docBases.forEach((b) => {
      candidates.push(b + 'components/header.html');
    });

    // From script location if available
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
        // ignore malformed script src
      }
    }

    // Prefer cached URLs first if present
    try {
      const cacheKey = 'headerCandidateCache';
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || '[]');
      if (Array.isArray(cached) && cached.length > 0) {
        const ordered = [
          ...cached,
          ...candidates.filter((c) => !cached.includes(c)),
        ];
        return [...new Set(ordered)];
      }
    } catch {
      // ignore cache issues
    }

    return candidates;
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

    // Normalize relative paths in the loaded snippet
    absolutizeUrls(tempDiv, result.url);

    // Compute site root from header location,
    // then rebase sanity-images and navigation links to that root.
    const siteRoot = getSiteRootFromHeaderUrl(result.url);
    rebaseSanityImages(tempDiv, siteRoot);
    rebaseNavLinks(tempDiv, siteRoot);

    // Inject desktop header
    const desktopHeader = tempDiv.querySelector('.desktop-header');
    if (desktopHeader) {
      headerPlaceholder.innerHTML = desktopHeader.innerHTML;
    }

    // Inject mobile menu
    const mobileMenuContent = tempDiv.querySelector('.mobile-menu');
    if (mobileMenuContent) {
      mobileMenu.innerHTML = mobileMenuContent.innerHTML;
    }

    // Dispatch event for any dependent scripts
    const event = new CustomEvent('headerLoaded', {
      detail: { source: result.url, siteRoot: siteRoot },
    });
    document.dispatchEvent(event);
  }

  // Run at DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeader);
  } else {
    loadHeader();
  }
})();

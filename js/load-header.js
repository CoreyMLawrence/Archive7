// Load header content dynamically
function loadHeader() {
  const headerPlaceholder = document.getElementById('header-placeholder');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!headerPlaceholder || !mobileMenu) return;

  // Determine the base URL for fetching components
  let headerPath;
  // Find the script tag for this file
  const scripts = document.getElementsByTagName('script');
  let thisScriptSrc = '';
  for (let i = 0; i < scripts.length; i++) {
    if (scripts[i].src && scripts[i].src.includes('load-header.js')) {
      thisScriptSrc = scripts[i].src;
      break;
    }
  }
  try {
    const scriptUrl = new URL(thisScriptSrc, window.location.origin);
    const isRemote = scriptUrl.origin !== window.location.origin;
    if (isRemote) {
      // Use the remote origin as base
      headerPath = scriptUrl.origin + '/components/header.html';
    } else {
      // Local logic as before
      const currentPath = window.location.pathname;
      const pathSegments = currentPath
        .split('/')
        .filter((segment) => segment !== '');
      if (pathSegments.length <= 1) {
        headerPath = '/components/header.html';
      } else {
        const depth = pathSegments.length;
        const backPath = '../'.repeat(depth);
        headerPath = `${backPath}components/header.html`;
      }
    }
  } catch (e) {
    // Fallback to local logic
    const currentPath = window.location.pathname;
    const pathSegments = currentPath
      .split('/')
      .filter((segment) => segment !== '');
    if (pathSegments.length <= 1) {
      headerPath = '/components/header.html';
    } else {
      const depth = pathSegments.length;
      const backPath = '../'.repeat(depth);
      headerPath = `${backPath}components/header.html`;
    }
  }

  fetch(headerPath)
    .then((response) => response.text())
    .then((data) => {
      // Create a temporary container to parse the HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = data;

      // If loading from remote, fix relative paths
      const scriptUrl = new URL(thisScriptSrc, window.location.origin);
      const isRemote = scriptUrl.origin !== window.location.origin;

      if (isRemote) {
        // Fix relative paths in images, links, etc.
        const images = tempDiv.querySelectorAll('img[src^="/"]');
        images.forEach((img) => {
          img.src = scriptUrl.origin + img.getAttribute('src');
        });

        const links = tempDiv.querySelectorAll('a[href^="/"]');
        links.forEach((link) => {
          // Don't modify navigation links, only resource links
          const href = link.getAttribute('href');
          if (
            href.includes('.') ||
            href.startsWith('/assets') ||
            href.startsWith('/images') ||
            href.startsWith('/sanity-images')
          ) {
            link.href = scriptUrl.origin + href;
          }
        });
      }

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

      // Trigger header loaded event
      const event = new CustomEvent('headerLoaded');
      document.dispatchEvent(event);
    })
    .catch((error) => {
      console.error('Error loading header:', error);
    });
}

// Load header as soon as possible
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadHeader);
} else {
  loadHeader();
}

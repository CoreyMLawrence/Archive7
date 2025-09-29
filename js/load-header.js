// Load header content dynamically
function loadHeader() {
  const headerPlaceholder = document.getElementById('header-placeholder');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!headerPlaceholder || !mobileMenu) return;

  // Calculate relative path to components directory based on current page location
  const currentPath = window.location.pathname;
  const pathSegments = currentPath
    .split('/')
    .filter((segment) => segment !== '');

  let headerPath;

  if (pathSegments.length <= 1) {
    // Root level or single directory (e.g., "/" or "/properties")
    headerPath = '/components/header.html';
  } else {
    // Multiple levels deep - calculate relative path
    const depth = pathSegments.length;
    const backPath = '../'.repeat(depth);
    headerPath = `${backPath}components/header.html`;
  }

  fetch(headerPath)
    .then((response) => response.text())
    .then((data) => {
      // Create a temporary container to parse the HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = data;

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

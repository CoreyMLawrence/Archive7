// Load header content dynamically
function loadHeader() {
  const headerPlaceholder = document.getElementById('header-placeholder');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!headerPlaceholder || !mobileMenu) return;

  // Calculate relative path to components directory based on current page location
  const currentPath = window.location.pathname;
  const pathSegments = currentPath
    .split('/')
    .filter((segment) => segment.length > 0);

  // Remove the last segment if it's a file (has extension) or if we're in a subdirectory
  if (pathSegments.length > 0) {
    const lastSegment = pathSegments[pathSegments.length - 1];
    if (lastSegment.includes('.') || pathSegments.length > 1) {
      pathSegments.pop();
    }
  }

  // Build relative path to components directory
  const relativePath =
    pathSegments.length > 0
      ? '../'.repeat(pathSegments.length) + 'components/header.html'
      : 'components/header.html';

  const headerPath = relativePath;

  // console.log('Loading header from:', headerPath);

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

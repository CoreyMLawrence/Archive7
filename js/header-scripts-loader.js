/**
 * Header Scripts Loader
 * Fetches and injects header tracking scripts from Sanity CMS
 */

(function () {
  'use strict';

  // Load header scripts dynamically
  function loadHeaderScripts() {
    // Calculate the correct path based on current page location
    const currentPath = window.location.pathname;
    let headerScriptsPath;

    // Determine depth based on path segments (excluding empty segments)
    const pathSegments = currentPath
      .split('/')
      .filter((segment) => segment !== '');

    console.log('Header Scripts Loader Debug:', {
      currentPath,
      pathSegments,
      segmentCount: pathSegments.length,
    });

    if (pathSegments.length <= 1) {
      // Root level or single directory (e.g., "/" or "/properties")
      headerScriptsPath = '/components/header-scripts.html';
    } else {
      // Multiple levels deep - calculate relative path
      // For /properties/property-name/ we need to go back 2 levels: ../../
      const depth = pathSegments.length;
      const backPath = '../'.repeat(depth);
      headerScriptsPath = `${backPath}components/header-scripts.html`;
    }

    console.log('Calculated header scripts path:', headerScriptsPath);

    fetch(headerScriptsPath)
      .then((response) => {
        if (!response.ok) {
          console.warn('No header scripts found or file not accessible');
          return null;
        }
        return response.text();
      })
      .then((scriptsHtml) => {
        if (scriptsHtml && scriptsHtml.trim()) {
          // Create a temporary container to parse the HTML
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = scriptsHtml;

          // Get all script tags from the loaded content
          const scripts = tempDiv.querySelectorAll('script');

          // Inject each script into the head
          scripts.forEach((script) => {
            const newScript = document.createElement('script');

            // Copy all attributes from the original script
            Array.from(script.attributes).forEach((attr) => {
              newScript.setAttribute(attr.name, attr.value);
            });

            // Copy the script content
            newScript.textContent = script.textContent;

            // Append to head
            document.head.appendChild(newScript);
          });
        }
      })
      .catch((error) => {
        console.error('Error loading header scripts:', error);
      });
  }

  // Load header scripts as soon as possible
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadHeaderScripts);
  } else {
    loadHeaderScripts();
  }
})();

/**
 * Header Scripts Loader
 * Fetches and injects header tracking scripts from Sanity CMS
 */

(function () {
  'use strict';

  // Load header scripts dynamically
  function loadHeaderScripts() {
    // Use absolute path from site root - this works for both development and production
    const headerScriptsPath = '/components/header-scripts.html';

    console.log('Loading header scripts from:', headerScriptsPath);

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

          console.log(`✅ Loaded ${scripts.length} header scripts`);
        } else {
          console.log('No header scripts to load');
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

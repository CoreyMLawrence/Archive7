/**
 * Header Scripts Loader
 * Fetches and injects header tracking scripts from Sanity CMS
 */

(function () {
  'use strict';

  // Load header scripts dynamically

  function loadHeaderScripts() {
    // Determine the base URL for fetching header-scripts.html
    let headerScriptsPath;
    // Find the script tag for this file
    const scripts = document.getElementsByTagName('script');
    let thisScriptSrc = '';
    for (let i = 0; i < scripts.length; i++) {
      if (
        scripts[i].src &&
        scripts[i].src.includes('header-scripts-loader.js')
      ) {
        thisScriptSrc = scripts[i].src;
        break;
      }
    }
    try {
      const scriptUrl = new URL(thisScriptSrc, window.location.origin);
      const isRemote = scriptUrl.origin !== window.location.origin;
      if (isRemote) {
        // Use the remote origin as base
        headerScriptsPath =
          scriptUrl.origin + '/components/header-scripts.html';
      } else {
        // Local logic as before
        const currentPath = window.location.pathname;
        const pathSegments = currentPath
          .split('/')
          .filter((segment) => segment !== '');
        if (pathSegments.length <= 1) {
          headerScriptsPath = '/components/header-scripts.html';
        } else {
          const depth = pathSegments.length;
          const backPath = '../'.repeat(depth);
          headerScriptsPath = `${backPath}components/header-scripts.html`;
        }
      }
    } catch (e) {
      // Fallback to local logic
      const currentPath = window.location.pathname;
      const pathSegments = currentPath
        .split('/')
        .filter((segment) => segment !== '');
      if (pathSegments.length <= 1) {
        headerScriptsPath = '/components/header-scripts.html';
      } else {
        const depth = pathSegments.length;
        const backPath = '../'.repeat(depth);
        headerScriptsPath = `${backPath}components/header-scripts.html`;
      }
    }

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

/**
 * Footer Scripts Loader
 * Fetches and injects footer tracking scripts from Sanity CMS
 */

// Load footer scripts dynamically
function loadFooterScripts() {
  // Use absolute path from site root - this works for both development and production
  const footerScriptsPath = '/components/footer-scripts.html';

  console.log('Loading footer scripts from:', footerScriptsPath);

  fetch(footerScriptsPath)
    .then((response) => {
      if (!response.ok) {
        console.warn('No footer scripts found or file not accessible');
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

        // Inject each script into the body
        scripts.forEach((script) => {
          const newScript = document.createElement('script');

          // Copy all attributes from the original script
          Array.from(script.attributes).forEach((attr) => {
            newScript.setAttribute(attr.name, attr.value);
          });

          // Copy the script content
          newScript.textContent = script.textContent;

          // Append to body
          document.body.appendChild(newScript);
        });

        console.log(`✅ Loaded ${scripts.length} footer scripts`);
      } else {
        console.log('No footer scripts to load');
      }
    })
    .catch((error) => {
      console.error('Error loading footer scripts:', error);
    });
}

// Load footer scripts as soon as possible
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadFooterScripts);
} else {
  loadFooterScripts();
}

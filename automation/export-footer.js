// export-footer.js
// Extracts the inner HTML for the footer from components/footer.html and injects it into all built pages, just like the header logic.

const fs = require('fs');
const path = require('path');

const COMPONENT_PATH = path.join(__dirname, '../components/footer.html');
const BUILD_DIR = path.join(__dirname, '../build/_site');

function injectFooterIntoFile(filePath, footerHtml) {
  let html = fs.readFileSync(filePath, 'utf8');
  // Find the outermost footer div and replace its inner HTML
  html = html.replace(/(<footer[\s\S]*?>)([\s\S]*?)(<\/footer>)/i, (match, openTag, oldInner, closeTag) => {
    // Only replace the inner HTML, keep the outermost tag
    return openTag + '\n' + footerHtml + '\n' + closeTag;
  });
  fs.writeFileSync(filePath, html, 'utf8');
}

function processAllHtmlFiles(dir, footerHtml) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processAllHtmlFiles(fullPath, footerHtml);
    } else if (file.endsWith('.html')) {
      injectFooterIntoFile(fullPath, footerHtml);
    }
  });
}

function main() {
  const footerHtml = fs.readFileSync(COMPONENT_PATH, 'utf8');
  processAllHtmlFiles(BUILD_DIR, footerHtml);
  console.log('✅ Footer injected into all built pages.');
}

if (require.main === module) {
  main();
}

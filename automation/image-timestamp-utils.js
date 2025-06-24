/**
 * @fileoverview Image Timestamp Utilities - Adds timestamp parameters to images for cache busting
 */

/**
 * Generate a timestamp string in YYYYMMDDHHMMSS format
 * @returns {string} Timestamp string
 */
export function generateTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

/**
 * Add timestamp parameter to an image src path
 * @param {string} imageSrc - The original image src path
 * @param {string} timestamp - Optional timestamp (generates one if not provided)
 * @returns {string} Image src with timestamp parameter
 */
export function addImageTimestamp(imageSrc, timestamp = null) {
  if (!imageSrc) return imageSrc;
  
  const ts = timestamp || generateTimestamp();
  const separator = imageSrc.includes('?') ? '&' : '?';
  
  return `${imageSrc}${separator}updated=${ts}`;
}

/**
 * Process HTML content and add timestamps to all image src attributes
 * @param {string} htmlContent - HTML content to process
 * @param {string} timestamp - Optional timestamp (generates one if not provided)
 * @returns {string} HTML content with timestamped images
 */
export function addTimestampsToHTML(htmlContent, timestamp = null) {
  if (!htmlContent) return htmlContent;
  
  const ts = timestamp || generateTimestamp();
  
  // Replace all img src attributes with timestamped versions
  return htmlContent.replace(
    /<img([^>]+)src=["']([^"']+)["']([^>]*)>/gi,
    (match, before, src, after) => {
      const timestampedSrc = addImageTimestamp(src, ts);
      return `<img${before}src="${timestampedSrc}"${after}>`;
    }
  );
}

/**
 * Process CSS background-image properties and add timestamps
 * @param {string} cssContent - CSS content to process  
 * @param {string} timestamp - Optional timestamp (generates one if not provided)
 * @returns {string} CSS content with timestamped background images
 */
export function addTimestampsToCSS(cssContent, timestamp = null) {
  if (!cssContent) return cssContent;
  
  const ts = timestamp || generateTimestamp();
  
  // Replace background-image url() properties
  return cssContent.replace(
    /background-image:\s*url\(["']?([^"')]+)["']?\)/gi,
    (match, url) => {
      const timestampedUrl = addImageTimestamp(url, ts);
      return `background-image: url("${timestampedUrl}")`;
    }
  );
}

# Tracking Scripts Integration

This document describes the tracking scripts integration system that follows the same pattern as the header menu system.

## Overview

The tracking scripts system uses static HTML files and JavaScript loaders to dynamically inject tracking scripts (Google Analytics, Facebook Pixel, etc.) into pages at runtime. This approach provides:

- **Dynamic Management**: Scripts can be enabled/disabled via Sanity CMS
- **Performance**: Scripts are loaded asynchronously
- **Flexibility**: Different scripts can be placed in header or footer
- **Consistency**: Follows the same pattern as the header system

## Architecture

### 1. Sanity Schema (`cms/schemas/trackingScript.js`)

Defines the tracking script content type with fields:

- `scriptName`: Human-readable name
- `enabled`: Boolean to enable/disable
- `location`: "header" or "footer"
- `scriptCode`: Raw HTML script code

### 2. Export Process (`automation/sanity-export.js`)

The Sanity export script:

1. Fetches enabled tracking scripts from Sanity
2. Groups scripts by location (header/footer)
3. Creates static HTML files in `/components/`:
   - `header-scripts.html` - Contains all header scripts
   - `footer-scripts.html` - Contains all footer scripts

### 3. Static HTML Files

Scripts are stored as static HTML files in the `/components/` directory:

- `/components/header-scripts.html` - Scripts for `<head>`
- `/components/footer-scripts.html` - Scripts for `<body>` end

### 4. JavaScript Loaders

Two loader scripts fetch and inject the static HTML files:

#### `js/header-scripts-loader.js`

- Fetches `/components/header-scripts.html`
- Parses script tags from the HTML
- Injects scripts into `<head>`
- Loads as early as possible

#### `js/footer-scripts-loader.js`

- Fetches `/components/footer-scripts.html`
- Parses script tags from the HTML
- Injects scripts into `<body>` end
- Loads as early as possible

### 5. Build Process

Eleventy copies the `/components/` directory to the build output, making the static HTML files available at runtime.

## Usage

### Adding Scripts to Pages

Include both loader scripts in your page templates:

```html
<!-- In <head> -->
<script defer src="/js/header-scripts-loader.js"></script>

<!-- Before closing </body> -->
<script defer src="/js/footer-scripts-loader.js"></script>
```

### Managing Scripts in Sanity

1. Go to Sanity Studio
2. Navigate to "Tracking Scripts"
3. Create a new script or edit existing
4. Set the location (header/footer)
5. Paste the raw HTML script code
6. Enable/disable as needed
7. Save and rebuild

### Example Script Entry

```javascript
{
  scriptName: "Google Analytics",
  enabled: true,
  location: "header",
  scriptCode: `
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-XXXXXXXXXX');
    </script>
  `
}
```

## File Structure

```
website2.0/
├── cms/schemas/trackingScript.js          # Sanity schema
├── automation/sanity-export.js            # Export script
├── components/
│   ├── header-scripts.html               # Static header scripts
│   └── footer-scripts.html               # Static footer scripts
├── js/
│   ├── header-scripts-loader.js          # Header loader
│   └── footer-scripts-loader.js          # Footer loader
├── build/.eleventy.js                    # Copies components/
└── automation/test-tracking-scripts.js   # Test script
```

## Testing

Run the test script to verify the integration:

```bash
node automation/test-tracking-scripts.js
```

This will check:

- Static HTML files exist in `/components/`
- JavaScript loaders exist
- File content is accessible

## Benefits

1. **Performance**: Scripts load asynchronously without blocking page render
2. **Flexibility**: Easy to enable/disable scripts via CMS
3. **Maintainability**: Follows established header pattern
4. **Reliability**: Static files are more reliable than dynamic generation
5. **Debugging**: Clear separation between build-time and runtime

## Troubleshooting

### Scripts Not Loading

1. Check browser console for fetch errors
2. Verify static HTML files exist in `/components/`
3. Ensure Eleventy is copying the components directory
4. Check network tab for 404 errors

### Scripts Not Executing

1. Verify script code is valid HTML
2. Check for JavaScript errors in console
3. Ensure scripts have proper attributes (async, defer, etc.)

### Build Issues

1. Run `node automation/sanity-export.js` to regenerate files
2. Check Sanity connection and permissions
3. Verify schema is properly configured

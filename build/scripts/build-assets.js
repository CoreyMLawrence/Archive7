const fs = require('fs');
const path = require('path');

console.log('🔨 Building assets...');

function copyAssets() {
  const rootDir = path.resolve(process.cwd(), '../../');
  const distDir = path.resolve(process.cwd(), '../dist');
  
  // Ensure dist directory exists
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }
  
  // Copy CSS files
  const cssSource = path.join(rootDir, 'css');
  const cssTarget = path.join(distDir, 'css');
  
  if (fs.existsSync(cssSource)) {
    copyDirectory(cssSource, cssTarget);
    console.log('✅ Copied CSS files');
  }
  
  // Copy JS files
  const jsSource = path.join(rootDir, 'js');
  const jsTarget = path.join(distDir, 'js');
  
  if (fs.existsSync(jsSource)) {
    copyDirectory(jsSource, jsTarget);
    console.log('✅ Copied JS files');
  }
  
  // Copy images
  const imgSource = path.join(rootDir, 'images');
  const imgTarget = path.join(distDir, 'images');
  
  if (fs.existsSync(imgSource)) {
    copyDirectory(imgSource, imgTarget);
    console.log('✅ Copied images');
  }

  // Copy customer logos
  const logosSource = path.join(rootDir, 'customer-logos');
  const logosTarget = path.join(distDir, 'customer-logos');
  
  if (fs.existsSync(logosSource)) {
    copyDirectory(logosSource, logosTarget);
    console.log('✅ Copied customer logos');
  }
}

function copyDirectory(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Build assets
copyAssets();
console.log('✅ Asset build complete');

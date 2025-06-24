const fs = require('fs');
const path = require('path');
const chokidar = require('chokidar');

console.log('👀 Watching assets for changes...');

// Copy existing assets to dist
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

// Initial copy
copyAssets();

// Watch for changes
const watcher = chokidar.watch(['../../css/**/*', '../../js/**/*', '../../images/**/*'], {
  ignored: /node_modules/,
  persistent: true
});

watcher.on('change', () => {
  console.log('📁 Asset changed, copying...');
  copyAssets();
});

console.log('✅ Asset watcher started');

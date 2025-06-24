#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync } from 'fs';

console.log('🔨 Simple local build for development/testing...\n');

try {
  // 1. Export content from Sanity
  console.log('📥 Fetching content from Sanity...');
  execSync('node automation/sanity-export.js', { stdio: 'inherit' });

  // 2. Build Eleventy site
  console.log('🏗️ Building Eleventy site...');
  execSync('npm run build', { cwd: 'build', stdio: 'inherit' });

  // 3. Build Sanity Studio
  console.log('🎨 Building Sanity Studio...');
  execSync('npm run build', { cwd: 'cms', stdio: 'inherit' });

  // 4. Copy everything together
  console.log('📋 Assembling final site...');

  // Clean and create output directory
  if (existsSync('_site')) {
    execSync('rmdir /s /q _site', { shell: true, stdio: 'inherit' });
  }
  execSync('mkdir _site', { shell: true });

  // Copy main site
  execSync('xcopy build\\dist\\* _site\\ /e /i /y', {
    shell: true,
    stdio: 'inherit',
  });

  // Copy admin interface
  execSync('mkdir _site\\admin', { shell: true });
  execSync('xcopy cms\\dist\\* _site\\admin\\ /e /i /y', {
    shell: true,
    stdio: 'inherit',
  });

  // Fix admin paths
  console.log('🔧 Fixing admin paths...');
  execSync(
    "powershell -Command \"(Get-Content '_site\\admin\\index.html') -replace '\"/static/', '\"./static/' -replace \"'/static/\", \"'./static/\" | Set-Content '_site\\admin\\index.html'\"",
    { stdio: 'inherit' }
  );

  console.log('\n✅ Build complete!');
  console.log('📁 Your site is ready in: _site/');
  console.log('🌐 To serve locally: cd _site && python -m http.server 8000');
  console.log('🎨 Sanity Studio will be at: http://localhost:8000/admin/');
} catch (error) {
  console.error('\n❌ Build failed:', error.message);
  process.exit(1);
}

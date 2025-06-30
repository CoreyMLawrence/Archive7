#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, statSync } from 'fs';
import { join } from 'path';

console.log('⚡ Fast build - Content update only...\n');

// Check if admin needs to be rebuilt (for CI/CD optimization)
function needsAdminRebuild() {
  const adminDistPath = './cms/dist';
  const buildDistPath = './build/_site';
  
  // In CI/CD, if we have a cache and admin dist exists, check if it's recent
  if (existsSync(adminDistPath) && existsSync(buildDistPath)) {
    try {
      const adminStat = statSync(join(adminDistPath, 'index.html'));
      const buildStat = statSync(join(buildDistPath, 'index.html'));
      
      // If admin was built recently (within 6 hours), skip rebuild
      const sixHoursAgo = Date.now() - (6 * 60 * 60 * 1000);
      if (adminStat.mtime.getTime() > sixHoursAgo) {
        console.log('🎯 Admin build is recent, skipping rebuild');
        return false;
      }
    } catch (error) {
      console.log('📊 Could not check admin timestamps, rebuilding admin');
      return true;
    }
  }
  
  return true;
}

// Check if this is the first build (no previous artifacts)
function isFirstBuild() {
  return !existsSync('./build/_site') || !existsSync('./cms/dist');
}

async function main() {
  try {
    // If this is the first build, do a full build
    if (isFirstBuild()) {
      console.log('🔄 First build detected, running full build...');
      
      // 1. Export content from Sanity
      console.log('📥 Fetching content from Sanity...');
      
      // Export properties.json first (needed for property pages)
      console.log('🏢 Exporting properties data...');
      execSync('node automation/export-properties-json.js', { stdio: 'inherit' });
      
      // Export header data (needed for navigation)
      console.log('🧭 Exporting header/navigation data...');
      execSync('node automation/export-header.js', { stdio: 'inherit' });
      // Export footer data (inject component into all built pages)
      console.log('🦶 Exporting footer data...');
      execSync('node automation/export-footer.js', { stdio: 'inherit' });
      
      // Export homepage and process assets
      console.log('🏠 Exporting homepage content and assets...');
      execSync('node automation/sanity-export.js', { stdio: 'inherit' });
      
      // Build individual property pages
      console.log('🏗️ Building property pages...');
      execSync('node automation/build-properties.js', { stdio: 'inherit' });

      // 2. Build Eleventy site  
      console.log('🏗️ Building Eleventy site...');
      execSync('npm run build --workspace=build', { stdio: 'inherit' });
      
      // Copy built files to root
      console.log('📋 Copying built files to root...');
      execSync('node automation/copy-built-files.js', { stdio: 'inherit' });

      // 3. Build Sanity Studio
      console.log('🎨 Building Sanity Studio...');
      execSync('npm run build --workspace=cms', { stdio: 'inherit' });
      
      console.log('✅ Full build complete!');
      return;
    }

    // Fast build for subsequent builds
    console.log('⚡ Subsequent build detected, optimizing...');

    // 1. Always export content from Sanity (essential for content changes)
    console.log('📥 Fetching latest content from Sanity...');
    
    // Export properties.json first (needed for property pages)
    console.log('🏢 Exporting properties data...');
    execSync('node automation/export-properties-json.js', { stdio: 'inherit' });
    
    // Export header data (needed for navigation)
    console.log('🧭 Exporting header/navigation data...');
    execSync('node automation/export-header.js', { stdio: 'inherit' });
    // Export footer data (inject component into all built pages)
    console.log('🦶 Exporting footer data...');
    execSync('node automation/export-footer.js', { stdio: 'inherit' });
    
    // Export homepage and process assets
    console.log('🏠 Exporting homepage content and assets...');
    execSync('node automation/sanity-export.js', { stdio: 'inherit' });
    
    // Build individual property pages
    console.log('🏗️ Building property pages...');
    execSync('node automation/build-properties.js', { stdio: 'inherit' });

    // 2. Always build Eleventy site (needed for content updates)
    console.log('🏗️ Building Eleventy site with new content...');
    execSync('npm run build --workspace=build', { stdio: 'inherit' });
    
    // Copy built files to root
    console.log('📋 Copying built files to root...');
    execSync('node automation/copy-built-files.js', { stdio: 'inherit' });

    // 3. Conditionally build admin (only if needed)
    if (needsAdminRebuild()) {
      console.log('🎨 Building Sanity Studio (required)...');
      execSync('npm run build --workspace=cms', { stdio: 'inherit' });
    } else {
      console.log('⚡ Skipping Sanity Studio build (using cached version)');
    }

    console.log('\n⚡ Fast build complete!');
    console.log('📊 Optimized for speed by preserving admin cache when possible');
  } catch (error) {
    console.error('\n❌ Fast build failed:', error.message);
    console.log('💡 Falling back to full build...');
    
    try {
      // Fallback to full build
      console.log('🏢 Exporting properties data...');
      execSync('node automation/export-properties-json.js', { stdio: 'inherit' });
      
      console.log('🧭 Exporting header/navigation data...');
      execSync('node automation/export-header.js', { stdio: 'inherit' });
      // Export footer data (inject component into all built pages)
      console.log('🦶 Exporting footer data...');
      execSync('node automation/export-footer.js', { stdio: 'inherit' });
      
      console.log('🏠 Exporting homepage content and assets...');
      execSync('node automation/sanity-export.js', { stdio: 'inherit' });
      
      console.log('🏗️ Building property pages...');
      execSync('node automation/build-properties.js', { stdio: 'inherit' });
      
      console.log('🏗️ Building Eleventy site...');
      execSync('npm run build --workspace=build', { stdio: 'inherit' });
      
      console.log('📋 Copying built files to root...');
      execSync('node automation/copy-built-files.js', { stdio: 'inherit' });
      
      console.log('🎨 Building Sanity Studio...');
      execSync('npm run build --workspace=cms', { stdio: 'inherit' });
      console.log('✅ Fallback build complete!');
    } catch (fallbackError) {
      console.error('❌ Fallback build also failed:', fallbackError.message);
      process.exit(1);
    }
  }
}

// Run the main function
main();

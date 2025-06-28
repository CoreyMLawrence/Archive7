const fs = require('fs');
const path = require('path');

console.log('🔨 Building header component...');

async function buildHeader() {
  try {
    const rootDir = path.resolve(process.cwd(), '../');
    const siteDir = path.resolve(process.cwd(), '_site');
    const componentsDir = path.join(rootDir, 'components');
    
    // Ensure components directory exists in root
    if (!fs.existsSync(componentsDir)) {
      fs.mkdirSync(componentsDir, { recursive: true });
    }
    
    // Check if header/index.html exists in build output
    const headerSource = path.join(siteDir, 'header', 'index.html');
    const headerTarget = path.join(componentsDir, 'header.html');
    
    if (fs.existsSync(headerSource)) {
      // Copy the built header.html to components directory
      fs.copyFileSync(headerSource, headerTarget);
      console.log('✅ Header component built and copied to components/');
    } else {
      console.log('⚠️  Header build file not found - make sure build process runs first');
      console.log(`🔍 Looking for: ${headerSource}`);
    }
    
  } catch (error) {
    console.error('❌ Error building header:', error);
    process.exit(1);
  }
}

buildHeader();

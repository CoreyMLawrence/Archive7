import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function testTrackingScripts() {
  console.log('🧪 Testing tracking scripts integration...');

  const componentsDir = join(__dirname, '../components');
  const headerScriptsPath = join(componentsDir, 'header-scripts.html');
  const footerScriptsPath = join(componentsDir, 'footer-scripts.html');

  console.log('📁 Checking components directory:', componentsDir);
  console.log('📄 Header scripts file:', headerScriptsPath);
  console.log('📄 Footer scripts file:', footerScriptsPath);

  // Test header scripts
  if (existsSync(headerScriptsPath)) {
    const headerContent = readFileSync(headerScriptsPath, 'utf-8');
    console.log('✅ Header scripts file exists');
    console.log('📊 Header scripts content length:', headerContent.length);
    console.log(
      '📝 Header scripts preview:',
      headerContent.substring(0, 100) + '...'
    );
  } else {
    console.log('❌ Header scripts file not found');
  }

  // Test footer scripts
  if (existsSync(footerScriptsPath)) {
    const footerContent = readFileSync(footerScriptsPath, 'utf-8');
    console.log('✅ Footer scripts file exists');
    console.log('📊 Footer scripts content length:', footerContent.length);
    console.log(
      '📝 Footer scripts preview:',
      footerContent.substring(0, 100) + '...'
    );
  } else {
    console.log('❌ Footer scripts file not found');
  }

  // Test JavaScript loaders
  const headerLoaderPath = join(__dirname, '../js/header-scripts-loader.js');
  const footerLoaderPath = join(__dirname, '../js/footer-scripts-loader.js');

  if (existsSync(headerLoaderPath)) {
    console.log('✅ Header scripts loader exists');
  } else {
    console.log('❌ Header scripts loader not found');
  }

  if (existsSync(footerLoaderPath)) {
    console.log('✅ Footer scripts loader exists');
  } else {
    console.log('❌ Footer scripts loader not found');
  }

  console.log('🎯 Test complete!');
}

testTrackingScripts();

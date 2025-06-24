import { copyFileSync, existsSync } from 'fs';
import { join } from 'path';

function copyBuiltFiles() {
  console.log('📋 Copying built files to root...');
  
  try {
    const sourcePath = join(process.cwd(), 'build', '_site', 'index.html');
    const targetPath = join(process.cwd(), 'index.html');
    
    if (existsSync(sourcePath)) {
      copyFileSync(sourcePath, targetPath);
      console.log('✅ Copied index.html to root');
    } else {
      console.error('❌ Source file not found:', sourcePath);
      process.exit(1);
    }
    
    // Copy any other built files if needed
    // You can add more files here as needed
    
    console.log('🎉 File copy complete!');
  } catch (error) {
    console.error('❌ Error copying built files:', error);
    process.exit(1);
  }
}

copyBuiltFiles();

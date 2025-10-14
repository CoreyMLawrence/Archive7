import { copyFileSync, existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync, statSync, cpSync } from 'fs';
import { join, dirname } from 'path';

function copyBuiltFiles() {
  console.log('📋 Copying built files to root...');
  
  try {
    const buildSitePath = join(process.cwd(), 'build', '_site');
    
    if (!existsSync(buildSitePath)) {
      console.log('ℹ️ Build site files not found, skipping...');
      return;
    }
    
    // Copy index.html
    const sourcePath = join(buildSitePath, 'index.html');
    const targetPath = join(process.cwd(), 'index.html');
    
    if (existsSync(sourcePath)) {
      copyFileSync(sourcePath, targetPath);
      console.log('✅ Copied index.html to root');
    }
    
    // Copy blog folder
    const blogSourcePath = join(buildSitePath, 'blog');
    const blogTargetPath = join(process.cwd(), 'blog');
    
    if (existsSync(blogSourcePath)) {
      // Ensure blog directory exists
      if (!existsSync(blogTargetPath)) {
        mkdirSync(blogTargetPath, { recursive: true });
      }
      
      // Copy entire blog directory recursively
      cpSync(blogSourcePath, blogTargetPath, { recursive: true });
      console.log('✅ Copied blog folder to root');
    }
    
    console.log('🎉 Main file copy complete!');
  } catch (error) {
    console.error('❌ Error copying built files:', error);
    process.exit(1);
  }
}

function copyAdminFiles() {
  console.log('📋 Copying admin files from cms/dist to /admin...');

  try {
    // When running from cms directory, dist is in current directory
    // When running from root, cms/dist is the path
    const sourcePath = existsSync(join(process.cwd(), 'dist')) 
      ? join(process.cwd(), 'dist')
      : join(process.cwd(), 'cms', 'dist');
    
    // Target is always relative to root project directory
    const targetPath = existsSync(join(process.cwd(), 'cms'))
      ? join(process.cwd(), 'admin')
      : join(process.cwd(), '..', 'admin');

    if (!existsSync(sourcePath)) {
      console.error('❌ Admin source files not found:', sourcePath);
      process.exit(1);
    }

    // Ensure target directory exists
    if (!existsSync(targetPath)) {
      mkdirSync(targetPath, { recursive: true });
    }

    // Copy all files and adjust asset paths
    const files = readdirSync(sourcePath);
    
    files.forEach(file => {
      const srcFile = join(sourcePath, file);
      const destFile = join(targetPath, file);
      const stat = statSync(srcFile);

      if (stat.isDirectory()) {
        // Copy directories recursively
        cpSync(srcFile, destFile, { recursive: true });
        console.log(`✅ Copied directory ${file}`);
      } else if (file.endsWith('.html')) {
        // Read and modify HTML files to fix asset paths
        let content = readFileSync(srcFile, 'utf-8');
        
        // Convert absolute paths to relative paths for the admin directory
        content = content.replace(/href="\/static\//g, 'href="./static/');
        content = content.replace(/src="\/static\//g, 'src="./static/');
        content = content.replace(/url\("\/static\//g, 'url("./static/');
        
        writeFileSync(destFile, content);
        console.log(`✅ Copied and fixed paths in ${file}`);
      } else {
        // Copy other files as-is
        copyFileSync(srcFile, destFile);
        console.log(`✅ Copied ${file}`);
      }
    });

    console.log('🎉 Admin file copy complete!');
  } catch (error) {
    console.error('❌ Error copying admin files:', error);
    process.exit(1);
  }
}

// Run both functions
copyBuiltFiles();
copyAdminFiles();

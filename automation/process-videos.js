import { execSync } from 'child_process';
import { existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

/**
 * Video processing integration with sanity-export.js
 * This script is called after videos are downloaded from Sanity
 * to optimize them using FFmpeg
 */

function processVideos() {
  console.log('🎬 Starting video processing integration...');

  const videoDir = join(process.cwd(), 'build', 'src', 'sanity-videos');

  // Check if video directory exists
  if (!existsSync(videoDir)) {
    console.log('ℹ️  No video directory found, skipping processing');
    return;
  }

  // Check if there are any MP4 files
  const files = readdirSync(videoDir).filter((file) => file.endsWith('.mp4'));

  if (files.length === 0) {
    console.log('ℹ️  No MP4 files found in video directory');
    return;
  }

  console.log(`📹 Found ${files.length} video file(s) to process`);

  try {
    // Check if FFmpeg is available
    execSync('ffmpeg -version', { stdio: 'pipe' });
    console.log('✅ FFmpeg is available');
  } catch (error) {
    console.log('⚠️  FFmpeg not found, skipping video processing');
    console.log('💡 Videos will be used as-is from Sanity');
    return;
  }

  // Check file sizes and warn if they exceed GitHub's limit (100MB)
  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB in bytes
  let largeFiles = [];

  for (const file of files) {
    const filePath = join(videoDir, file);
    const stats = statSync(filePath);

    if (stats.size > MAX_FILE_SIZE) {
      largeFiles.push({ file, size: stats.size });
    }
  }

  if (largeFiles.length > 0) {
    console.log(
      '⚠️  Large video files detected that may exceed GitHub limits:'
    );
    largeFiles.forEach(({ file, size }) => {
      const sizeMB = (size / (1024 * 1024)).toFixed(1);
      console.log(`   ${file}: ${sizeMB}MB`);
    });
    console.log(
      '💡 Consider optimizing these videos in Sanity before uploading'
    );
  }

  try {
    // Run the video processing script
    console.log('🔄 Running video processing script...');
    execSync('chmod +x scripts/process-videos.sh', { stdio: 'inherit' });
    execSync('./scripts/process-videos.sh', {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    console.log('✅ Video processing completed successfully');
  } catch (error) {
    console.warn('⚠️  Video processing failed:', error.message);
    console.log('💡 Videos will be used as-is from Sanity');
  }
}

// Export the function for use in other scripts
export { processVideos };

// If this script is run directly, execute the processing
if (import.meta.url === `file://${process.argv[1]}`) {
  processVideos();
}

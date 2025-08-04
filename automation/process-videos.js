import { execSync } from 'child_process';
import {
  existsSync,
  readdirSync,
  statSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from 'fs';
import { join } from 'path';
import crypto from 'crypto';

/**
 * Video processing integration with sanity-export.js
 * This script is called after videos are downloaded from Sanity
 * to optimize them using FFmpeg
 */

function processVideos() {
  console.log('🎬 Starting video processing integration...');

  const videoDir = join(process.cwd(), 'build', 'src', 'sanity-videos');
  const hashFile = join(process.cwd(), 'build', 'src', '.homepage-hashes.json');

  // Check if video directory exists
  if (!existsSync(videoDir)) {
    console.log('ℹ️  No video directory found, skipping processing');
    return;
  }

  // Load existing hashes to check for changes
  let homepageHashes = {};
  if (existsSync(hashFile)) {
    try {
      homepageHashes = JSON.parse(readFileSync(hashFile, 'utf-8'));
    } catch (error) {
      console.warn('⚠️  Failed to load homepage hashes:', error.message);
    }
  }

  // Check if there are any MP4 files
  const files = readdirSync(videoDir).filter((file) => file.endsWith('.mp4'));

  if (files.length === 0) {
    console.log('ℹ️  No MP4 files found in video directory');
    return;
  }

  // Helper function to calculate file hash (same as sanity-export.js)
  function calculateFileHash(filePath) {
    try {
      const fileBuffer = readFileSync(filePath);
      return crypto.createHash('md5').update(fileBuffer).digest('hex');
    } catch (error) {
      return null;
    }
  }

  // Filter files that have actually changed
  const changedFiles = [];
  for (const file of files) {
    const filePath = join(videoDir, file);
    const hashKey = `sanity-videos/${file}`;

    // Check if file exists and calculate its hash
    if (existsSync(filePath)) {
      const currentHash = calculateFileHash(filePath);
      const lastHash = homepageHashes[hashKey];

      if (!currentHash) {
        console.log(`⚠️  Could not calculate hash for ${file}, skipping`);
        continue;
      }

      if (!lastHash || lastHash !== currentHash) {
        changedFiles.push(file);
        console.log(`🔄 Video changed: ${file}`);
      } else {
        console.log(`✓ Video unchanged: ${file}`);
      }
    }
  }

  if (changedFiles.length === 0) {
    console.log('ℹ️  No videos have changed, skipping processing');
    return;
  }

  console.log(
    `📹 Found ${changedFiles.length} changed video file(s) to process`
  );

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

  for (const file of changedFiles) {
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

  // Process each video individually to handle errors gracefully
  let processedCount = 0;
  let failedCount = 0;

  for (const file of changedFiles) {
    try {
      console.log(`🎥 Processing: ${file}`);

      // Run FFmpeg for this specific file
      const inputPath = join(videoDir, file);
      const filename = file.replace('.mp4', '');

      // Check if this is a hero video (needs multiple formats)
      if (filename.startsWith('hero-')) {
        const baseName = filename.replace(/-mobile|-tablet|-desktop/, '');

        // Define formats for hero videos
        const formats = [
          { name: 'mobile', width: 1080 },
          { name: 'tablet', width: 1280 },
          { name: 'desktop', width: 1920 },
        ];

        for (const format of formats) {
          const outputFile = join(videoDir, `${baseName}-${format.name}.mp4`);

          try {
            console.log(
              `  📱 Creating ${format.name} version (${format.width}px width)...`
            );

            execSync(
              `ffmpeg -i "${inputPath}" \
              -vf "scale=w=${format.width}:-2:force_original_aspect_ratio=decrease,fps=24" \
              -map 0:v:0 -map_metadata -1 \
              -c:v libx264 \
              -profile:v high \
              -pix_fmt yuv420p \
              -crf 30 \
              -preset veryslow \
              -tune film \
              -b:v 0 \
              -g 300 -keyint_min 300 \
              -movflags +faststart \
              -an \
              -y "${outputFile}"`,
              {
                stdio: 'pipe',
                cwd: process.cwd(),
              }
            );

            console.log(`  ✅ Created ${format.name} version`);
          } catch (error) {
            console.log(
              `  ⚠️  Failed to create ${format.name} version, using original`
            );
            // Copy original as fallback (Windows compatible)
            const copyCommand = process.platform === 'win32' ? 'copy' : 'cp';
            execSync(`"${copyCommand}" "${inputPath}" "${outputFile}"`, {
              stdio: 'pipe',
            });
          }
        }

        // Remove the original file since we now have format-specific versions
        try {
          const removeCommand = process.platform === 'win32' ? 'del' : 'rm -f';
          execSync(`"${removeCommand}" "${inputPath}"`, { stdio: 'pipe' });
        } catch (error) {
          // Ignore errors removing original file
        }
      } else {
        // For non-hero videos, just optimize the single file
        console.log('  🔧 Optimizing single video...');

        const tempFile = join(videoDir, `${filename}_optimized.mp4`);

        try {
          execSync(
            `ffmpeg -i "${inputPath}" \
            -vf "scale=w=1920:-2:force_original_aspect_ratio=decrease,fps=24" \
            -map 0:v:0 -map_metadata -1 \
            -c:v libx264 \
            -profile:v high \
            -pix_fmt yuv420p \
            -crf 30 \
            -preset veryslow \
            -tune film \
            -b:v 0 \
            -g 300 -keyint_min 300 \
            -movflags +faststart \
            -an \
            -y "${tempFile}"`,
            {
              stdio: 'pipe',
              cwd: process.cwd(),
            }
          );

          // Replace original with optimized version
          execSync(`mv "${tempFile}" "${inputPath}"`, { stdio: 'pipe' });
          console.log('  ✅ Optimized video');
        } catch (error) {
          console.log('  ⚠️  Failed to optimize, keeping original');
          // Remove temp file if it exists
          try {
            const removeCommand =
              process.platform === 'win32' ? 'del' : 'rm -f';
            execSync(`"${removeCommand}" "${tempFile}"`, { stdio: 'pipe' });
          } catch (e) {
            // Ignore errors
          }
        }
      }

      processedCount++;

      // Update hash for the processed file
      const processedFilePath = join(videoDir, file);
      if (existsSync(processedFilePath)) {
        const newHash = calculateFileHash(processedFilePath);
        if (newHash) {
          homepageHashes[`sanity-videos/${file}`] = newHash;
        }
      }
    } catch (error) {
      console.warn(`⚠️  Failed to process ${file}:`, error.message);
      failedCount++;
    }
  }

  // Save updated hashes
  try {
    const hashFile = join(
      process.cwd(),
      'build',
      'src',
      '.homepage-hashes.json'
    );
    const hashDir = join(process.cwd(), 'build', 'src');
    if (!existsSync(hashDir)) {
      mkdirSync(hashDir, { recursive: true });
    }
    writeFileSync(hashFile, JSON.stringify(homepageHashes, null, 2));
    console.log('💾 Updated video processing hashes');
  } catch (error) {
    console.warn('⚠️  Failed to save updated hashes:', error.message);
  }

  console.log(
    `✅ Video processing summary: ${processedCount} processed, ${failedCount} failed`
  );
}

// Export the function for use in other scripts
export { processVideos };

// If this script is run directly, execute the processing
if (import.meta.url === `file://${process.argv[1]}`) {
  processVideos();
}

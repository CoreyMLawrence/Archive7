import { execSync } from 'child_process';
import {
  existsSync,
  readdirSync,
  statSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from 'fs';
import { join, dirname } from 'path';
import crypto from 'crypto';

/**
 * Video processing integration with sanity-export.js
 * This script is called after videos are downloaded from Sanity
 * to optimize them using FFmpeg
 */

async function processVideos(videoData = null) {
  console.log('🎬 Starting video processing integration...');

  const hashFile = join(process.cwd(), 'build', 'src', '.homepage-hashes.json');

  // Load existing hashes to check for changes
  let homepageHashes = {};
  if (existsSync(hashFile)) {
    try {
      homepageHashes = JSON.parse(readFileSync(hashFile, 'utf-8'));
    } catch (error) {
      console.warn('⚠️  Failed to load homepage hashes:', error.message);
    }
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

  // Helper function to analyze video properties
  function analyzeVideo(videoPath) {
    try {
      const result = execSync(
        `ffprobe -v quiet -print_format json -show_format -show_streams "${videoPath}"`,
        { stdio: 'pipe', encoding: 'utf8' }
      );
      return JSON.parse(result);
    } catch (error) {
      console.log(`  ⚠️  Could not analyze video: ${error.message}`);
      return null;
    }
  }

  // Helper function to check if video needs optimization
  function needsOptimization(videoPath) {
    const analysis = analyzeVideo(videoPath);
    if (!analysis) return true; // If we can't analyze, assume it needs optimization

    try {
      const videoStream = analysis.streams.find(
        (s) => s.codec_type === 'video'
      );
      if (!videoStream) return true;

      const format = analysis.format;
      const width = parseInt(videoStream.width);
      const height = parseInt(videoStream.height);
      const codec = videoStream.codec_name;
      const bitrate = parseInt(format.bit_rate);
      const filesize = parseInt(format.size);

      // Check if already web-optimized
      const isWebOptimized =
        codec === 'h264' &&
        videoStream.profile &&
        (videoStream.profile.includes('High') ||
          videoStream.profile.includes('Main'));

      // Check if already small enough (width <= 1080)
      const isSmallEnough = width <= 1080;

      // Check if already has faststart (web optimized)
      // Look for moov atom at the beginning of the file
      const hasFaststart =
        format.tags && (format.tags.compatible_brands || '').includes('isom');

      // Alternative check: if moov is at the beginning (first 1000 bytes)
      let moovAtStart = false;
      try {
        const header = readFileSync(videoPath, { start: 0, end: 1000 });
        const moovIndex = header.indexOf('moov');
        moovAtStart = moovIndex > 0 && moovIndex < 1000;
      } catch (e) {
        // Ignore read errors
      }

      const hasFaststartOptimized = hasFaststart || moovAtStart;

      // Check if bitrate is reasonable (not too high)
      const isReasonableBitrate = !bitrate || bitrate < 5000000; // 5Mbps

      console.log(`  📊 Video analysis:`);
      console.log(`     Resolution: ${width}x${height}`);
      console.log(
        `     Codec: ${codec} (${videoStream.profile || 'unknown profile'})`
      );
      console.log(
        `     Bitrate: ${bitrate ? Math.round(bitrate / 1000000) + 'Mbps' : 'unknown'}`
      );
      console.log(`     File size: ${Math.round(filesize / 1024 / 1024)}MB`);
      console.log(`     Web optimized: ${isWebOptimized ? 'Yes' : 'No'}`);
      console.log(`     Small enough: ${isSmallEnough ? 'Yes' : 'No'}`);
      console.log(
        `     Has faststart: ${hasFaststartOptimized ? 'Yes' : 'No'}`
      );

      // If video is already optimized, skip processing
      if (
        isWebOptimized &&
        isSmallEnough &&
        hasFaststartOptimized &&
        isReasonableBitrate
      ) {
        console.log(`  ✅ Video is already optimized, skipping`);
        return false;
      }

      return true;
    } catch (error) {
      console.log(`  ⚠️  Error analyzing video: ${error.message}`);
      return true; // If analysis fails, assume it needs optimization
    }
  }

  // Find videos that have changed by checking the hash file
  const changedVideos = [];

  // Check sanity-videos directory
  const sanityVideosDir = join(process.cwd(), 'build', 'src', 'sanity-videos');
  if (existsSync(sanityVideosDir)) {
    const sanityVideos = readdirSync(sanityVideosDir).filter(
      (file) =>
        file.endsWith('.mp4') || file.endsWith('.webm') || file.endsWith('.mov')
    );

    for (const file of sanityVideos) {
      const filePath = join(sanityVideosDir, file);
      const hashKey = `sanity-videos/${file}`;

      if (existsSync(filePath)) {
        const currentHash = calculateFileHash(filePath);
        const lastHash = homepageHashes[hashKey];

        if (!currentHash) {
          console.log(`⚠️  Could not calculate hash for ${file}, skipping`);
          continue;
        }

        if (!lastHash || lastHash !== currentHash) {
          changedVideos.push({
            file,
            directory: 'sanity-videos',
            fullPath: filePath,
            hashKey,
          });
          console.log(`🔄 Video changed: sanity-videos/${file}`);
        } else {
          console.log(`✓ Video unchanged: sanity-videos/${file}`);
        }
      }
    }
  }

  // Check property directories for videos
  const propertiesDir = join(process.cwd(), 'properties');
  if (existsSync(propertiesDir)) {
    const propertyDirs = readdirSync(propertiesDir).filter((dir) => {
      const propertyPath = join(propertiesDir, dir);
      return existsSync(propertyPath) && statSync(propertyPath).isDirectory();
    });

    for (const propertyDir of propertyDirs) {
      const propertyPath = join(propertiesDir, propertyDir);
      const propertyVideos = readdirSync(propertyPath).filter(
        (file) =>
          file.endsWith('.mp4') ||
          file.endsWith('.webm') ||
          file.endsWith('.mov') ||
          file.endsWith('.ogg')
      );

      for (const file of propertyVideos) {
        const filePath = join(propertyPath, file);
        const hashKey = `properties/${propertyDir}/${file}`;

        if (existsSync(filePath)) {
          const currentHash = calculateFileHash(filePath);
          const lastHash = homepageHashes[hashKey];

          if (!currentHash) {
            console.log(`⚠️  Could not calculate hash for ${file}, skipping`);
            continue;
          }

          if (!lastHash || lastHash !== currentHash) {
            changedVideos.push({
              file,
              directory: `properties/${propertyDir}`,
              fullPath: filePath,
              hashKey,
            });
            console.log(`🔄 Video changed: properties/${propertyDir}/${file}`);
          } else {
            console.log(`✓ Video unchanged: properties/${propertyDir}/${file}`);
          }
        }
      }
    }
  }

  if (changedVideos.length === 0) {
    console.log('ℹ️  No videos have changed, skipping processing');
    return;
  }

  console.log(
    `📹 Found ${changedVideos.length} changed video file(s) to process`
  );

  // Check if FFmpeg is available and install if needed
  let ffmpegInstalled = false;
  try {
    execSync('ffmpeg -version', { stdio: 'pipe' });
    console.log('✅ FFmpeg is available');
    ffmpegInstalled = true;
  } catch (error) {
    console.log('⚠️  FFmpeg not found, attempting to install...');
    try {
      // Check if we're in a container/environment that supports apt
      if (process.platform === 'linux') {
        // Update package list with sudo
        execSync('sudo apt update', { stdio: 'pipe' });
        // Install FFmpeg with sudo
        execSync('sudo apt install -y ffmpeg', { stdio: 'pipe' });
        console.log('✅ FFmpeg installed successfully');
        ffmpegInstalled = true;
      } else {
        throw new Error('Not in a Linux environment that supports apt');
      }
    } catch (installError) {
      console.log('⚠️  Failed to install FFmpeg:', installError.message);
      console.log('💡 Videos will be used as-is from Sanity');
      return;
    }
  }

  // Check file sizes and warn if they exceed GitHub's limit (100MB)
  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB in bytes
  let largeFiles = [];

  for (const video of changedVideos) {
    const filePath = video.fullPath;
    const stats = statSync(filePath);

    if (stats.size > MAX_FILE_SIZE) {
      largeFiles.push({ file: video.file, size: stats.size });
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

  for (const video of changedVideos) {
    try {
      console.log(`🎥 Processing: ${video.directory}/${video.file}`);

      const inputPath = video.fullPath;
      const filename = video.file.replace(/\.(mp4|webm|mov|ogg)$/, '');
      const fileExt = video.file.match(/\.(mp4|webm|mov|ogg)$/)?.[1] || 'mp4';

      // Check if video actually needs optimization
      if (!needsOptimization(inputPath)) {
        processedCount++;
        continue;
      }

      // Check if this is a hero video (needs multiple formats)
      if (video.directory === 'sanity-videos' && filename.startsWith('hero-')) {
        const baseName = filename.replace(/-mobile|-tablet|-desktop/, '');
        const videoDir = join(process.cwd(), 'build', 'src', 'sanity-videos');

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

        // Rename input file to temporary name
        const tempInputPath = join(dirname(inputPath), `temp_input.${fileExt}`);
        const moveCommand = process.platform === 'win32' ? 'move' : 'mv';
        execSync(`"${moveCommand}" "${inputPath}" "${tempInputPath}"`, {
          stdio: 'pipe',
        });

        try {
          // Get video dimensions to determine scaling
          const analysis = analyzeVideo(tempInputPath);
          let scaleFilter =
            'scale=w=1920:-2:force_original_aspect_ratio=decrease';

          if (analysis) {
            const videoStream = analysis.streams.find(
              (s) => s.codec_type === 'video'
            );
            if (videoStream) {
              const width = parseInt(videoStream.width);
              const height = parseInt(videoStream.height);

              // Only scale down, never up
              if (width <= 1920 && height <= 1080) {
                console.log(
                  `  ℹ️  Video is already ${width}x${height}, keeping original size`
                );
                scaleFilter = 'scale=w=iw:h=ih'; // Keep original size
              } else {
                console.log(
                  `  📏 Scaling down from ${width}x${height} to max 1920x1080`
                );
              }
            }
          }

          execSync(
            `ffmpeg -i "${tempInputPath}" \
            -vf "${scaleFilter},fps=24" \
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
            -y "${inputPath}"`,
            {
              stdio: 'pipe',
              cwd: process.cwd(),
            }
          );

          // Verify the optimization worked
          if (existsSync(inputPath)) {
            const finalStats = statSync(inputPath);
            console.log(
              `  ✅ Optimized video created (${Math.round(finalStats.size / 1024 / 1024)}MB)`
            );
          } else {
            throw new Error('Optimized file was not created');
          }

          // Clean up temporary input file
          try {
            if (existsSync(tempInputPath)) {
              // Ensure file is writable before deletion
              if (process.platform !== 'win32') {
                execSync(`chmod 644 "${tempInputPath}"`, { stdio: 'pipe' });
              }

              // Use rm -f to force deletion
              const deleteCommand =
                process.platform === 'win32' ? 'del /f' : 'rm -f';
              execSync(`"${deleteCommand}" "${tempInputPath}"`, {
                stdio: 'pipe',
              });
              console.log('  🗑️  Cleaned up temporary input file');
            }
          } catch (cleanupError) {
            console.log('  ⚠️  Could not clean up temporary input file');
            // Try one more time with force
            try {
              if (existsSync(tempInputPath)) {
                execSync(`rm -f "${tempInputPath}"`, { stdio: 'pipe' });
                console.log('  🗑️  Force cleaned up temporary input file');
              }
            } catch (forceError) {
              console.log(
                '  ⚠️  Could not force clean up temporary input file'
              );
            }
          }
        } catch (error) {
          console.log(`  ⚠️  Failed to optimize: ${error.message}`);

          // Restore original file if optimization failed
          try {
            execSync(`"${moveCommand}" "${tempInputPath}" "${inputPath}"`, {
              stdio: 'pipe',
            });
            console.log('  ✅ Restored original file');
          } catch (restoreError) {
            console.log('  ⚠️  Could not restore original file');
          }
        }
      }

      processedCount++;

      // Update hash for the processed file
      if (existsSync(inputPath)) {
        const newHash = calculateFileHash(inputPath);
        if (newHash) {
          homepageHashes[video.hashKey] = newHash;
        }
      }
    } catch (error) {
      console.warn(
        `⚠️  Failed to process ${video.directory}/${video.file}:`,
        error.message
      );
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

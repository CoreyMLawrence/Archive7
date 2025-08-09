import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import {
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  unlinkSync,
  readFileSync,
} from 'fs';
import { join, extname } from 'path';
import { fetch } from 'undici';
import crypto from 'crypto';
import 'dotenv/config';
import { processVideos } from './process-videos.js';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  token: process.env.SANITY_TOKEN, // Add token for CI environments
});

// Create image URL builder
const builder = imageUrlBuilder(client);

function urlFor(source) {
  return builder.image(source);
}

// Helper function to sanitize filenames
function sanitizeFilename(filename) {
  return filename.replace(/[^a-z0-9.-]/gi, '_').toLowerCase();
}

// Helper function to calculate file hash
function calculateFileHash(filePath) {
  try {
    const fileBuffer = readFileSync(filePath);
    return crypto.createHash('md5').update(fileBuffer).digest('hex');
  } catch (error) {
    return null;
  }
}

// Load and save homepage asset hashes
function loadHomepageHashes() {
  const hashFile = join(process.cwd(), 'build', 'src', '.homepage-hashes.json');
  try {
    if (existsSync(hashFile)) {
      return JSON.parse(readFileSync(hashFile, 'utf-8'));
    }
  } catch (error) {
    console.warn('⚠️  Failed to load homepage hashes:', error.message);
  }
  return {};
}

function saveHomepageHashes(hashes) {
  const hashFile = join(process.cwd(), 'build', 'src', '.homepage-hashes.json');
  try {
    // Ensure the directory exists
    const hashDir = join(process.cwd(), 'build', 'src');
    if (!existsSync(hashDir)) {
      mkdirSync(hashDir, { recursive: true });
    }
    writeFileSync(hashFile, JSON.stringify(hashes, null, 2));
  } catch (error) {
    console.warn('⚠️  Failed to save homepage hashes:', error.message);
  }
}

// Helper function to remove old images with different extensions
function removeOldImages(directory, baseName, currentExt) {
  try {
    const assetDir = join(process.cwd(), 'build', 'src', directory);
    if (!existsSync(assetDir)) return;

    const files = readdirSync(assetDir);
    const sanitizedBaseName = sanitizeFilename(baseName);

    // Extensions to check for based on directory
    const extensions =
      directory === 'sanity-images'
        ? ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
        : ['.mp4', '.webm', '.mov', '.avi'];

    files.forEach((file) => {
      // Check if this file matches our base name but has a different extension
      const fileBaseName = file.substring(0, file.lastIndexOf('.'));
      const fileExt = file.substring(file.lastIndexOf('.'));

      if (
        fileBaseName === sanitizedBaseName &&
        extensions.includes(fileExt.toLowerCase()) &&
        fileExt !== currentExt
      ) {
        const oldFilePath = join(assetDir, file);
        unlinkSync(oldFilePath);
        console.log(
          `🗑️  Removed old ${directory === 'sanity-images' ? 'image' : 'video'}: ${directory}/${file}`
        );
      }
    });
  } catch (error) {
    console.warn(
      `⚠️  Failed to clean up old files for ${baseName}:`,
      error.message
    );
  }
}

// Helper function to download and save an asset locally with hash checking
async function downloadAsset(
  url,
  filename,
  directory,
  baseName,
  homepageHashes,
  assetId = null
) {
  if (!url) return null;

  try {
    // Create directory if it doesn't exist
    const assetDir = join(process.cwd(), 'build', 'src', directory);
    if (!existsSync(assetDir)) {
      mkdirSync(assetDir, { recursive: true });
    }

    const filePath = join(assetDir, filename);
    const hashKey = `${directory}/${filename}`;
    const assetIdKey = `${hashKey}_assetId`;

    // Quick check: if asset ID matches and file exists, skip hash calculation
    if (
      existsSync(filePath) &&
      homepageHashes[assetIdKey] &&
      assetId === homepageHashes[assetIdKey]
    ) {
      // Only calculate hash if we really need to verify
      if (homepageHashes[hashKey]) {
        // Skip console log for unchanged files to reduce CI output
        return `build/src/${directory}/${filename}`;
      }
    }

    // Asset ID changed or file doesn't exist
    if (
      assetId &&
      homepageHashes[assetIdKey] &&
      assetId !== homepageHashes[assetIdKey]
    ) {
      console.log(`🔄 Asset updated in Sanity: ${directory}/${filename}`);
    } else {
      console.log(`📥 Downloading: ${directory}/${filename}`);
    }

    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️  Failed to download ${filename}: ${response.status}`);
      return null;
    }

    // Get the file extension to clean up old files with different extensions
    const ext = extname(filename);

    // Remove old files with different extensions before saving the new one
    if (
      baseName &&
      (directory === 'sanity-images' || directory === 'sanity-videos')
    ) {
      removeOldImages(directory, baseName, ext);
    }

    // Save the file
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    writeFileSync(filePath, buffer);

    // Calculate and store the new hash and asset ID
    const newHash = calculateFileHash(filePath);
    if (newHash) {
      homepageHashes[hashKey] = newHash;
    }
    if (assetId) {
      homepageHashes[assetIdKey] = assetId;
    }

    console.log(`✓ Downloaded: ${directory}/${filename}`);
    return `build/src/${directory}/${filename}`;
  } catch (error) {
    console.warn(`⚠️  Failed to download ${filename}:`, error.message);
    return null;
  }
}

// Helper function to process image references into local paths
async function processImageField(imageField, baseName, homepageHashes) {
  if (!imageField || !imageField.asset || !imageField.asset._ref) {
    return null;
  }

  try {
    const assetId = imageField.asset._ref;
    const imageUrl = urlFor(imageField).url();
    const ext = extname(imageUrl).split('?')[0] || '.jpg';
    const filename = `${sanitizeFilename(baseName)}${ext}`;

    const localPath = await downloadAsset(
      imageUrl,
      filename,
      'sanity-images',
      baseName,
      homepageHashes,
      assetId
    );

    return {
      url: localPath,
      alt: imageField.alt || '',
    };
  } catch (error) {
    console.warn('⚠️  Failed to process image:', error.message);
    return null;
  }
}

// Helper function to process video files
async function processVideoField(videoField, baseName, homepageHashes) {
  if (!videoField || !videoField.asset) {
    return null;
  }

  try {
    const ref = videoField.asset._ref || videoField.asset._id;
    if (ref) {
      const videoUrl = `https://cdn.sanity.io/files/${client.config().projectId}/${client.config().dataset}/${ref.replace('file-', '').replace('-mp4', '.mp4')}`;
      const filename = `${sanitizeFilename(baseName)}.mp4`;

      const localPath = await downloadAsset(
        videoUrl,
        filename,
        'sanity-videos',
        baseName,
        homepageHashes,
        ref
      );

      return {
        url: localPath,
      };
    }
    return null;
  } catch (error) {
    console.warn('⚠️  Failed to process video:', error.message);
    return null;
  }
}

// Helper function to process service images
async function processServiceImages(serviceImages, homepageHashes) {
  if (!serviceImages) return {};

  const processed = {};
  const downloadTasks = []; // Collect all download tasks for parallel execution

  // Process leasing images
  if (serviceImages.leasing?.image) {
    downloadTasks.push(
      processImageField(
        serviceImages.leasing.image,
        'service-leasing',
        homepageHashes
      ).then((result) => ({ key: 'leasing', field: 'image', result }))
    );
  }

  // Process development images
  if (serviceImages.development) {
    if (serviceImages.development.mainImage) {
      downloadTasks.push(
        processImageField(
          serviceImages.development.mainImage,
          'service-development-main',
          homepageHashes
        ).then((result) => ({ key: 'development', field: 'mainImage', result }))
      );
    }
    if (serviceImages.development.smallImage1) {
      downloadTasks.push(
        processImageField(
          serviceImages.development.smallImage1,
          'service-development-small1',
          homepageHashes
        ).then((result) => ({
          key: 'development',
          field: 'smallImage1',
          result,
        }))
      );
    }
    if (serviceImages.development.smallImage2) {
      downloadTasks.push(
        processImageField(
          serviceImages.development.smallImage2,
          'service-development-small2',
          homepageHashes
        ).then((result) => ({
          key: 'development',
          field: 'smallImage2',
          result,
        }))
      );
    }
  }

  // Process construction images
  if (serviceImages.construction?.image) {
    downloadTasks.push(
      processImageField(
        serviceImages.construction.image,
        'service-construction',
        homepageHashes
      ).then((result) => ({ key: 'construction', field: 'image', result }))
    );
  }

  // Process site selection video
  if (serviceImages.siteSelection?.video) {
    downloadTasks.push(
      processVideoField(
        serviceImages.siteSelection.video,
        'service-siteselection',
        homepageHashes
      ).then((result) => ({ key: 'siteSelection', field: 'video', result }))
    );
  }

  // Execute all downloads in parallel
  if (downloadTasks.length > 0) {
    const results = await Promise.all(downloadTasks);

    // Organize results back into the structure
    results.forEach(({ key, field, result }) => {
      if (!processed[key]) processed[key] = {};
      processed[key][field] = result;
    });
  }

  return processed;
}

// Helper function to process hero videos
async function processHeroVideos(videos, homepageHashes) {
  if (!videos) return {};

  // Process all hero videos in parallel
  const [mobile, tablet, desktop, poster] = await Promise.all([
    processVideoField(videos.mobile, 'hero-mobile', homepageHashes),
    processVideoField(videos.tablet, 'hero-tablet', homepageHashes),
    processVideoField(videos.desktop, 'hero-desktop', homepageHashes),
    processImageField(videos.poster, 'hero-poster', homepageHashes),
  ]);

  return {
    mobile,
    tablet,
    desktop,
    poster,
  };
}

// Helper function to process gallery images
async function processGallery(gallery, homepageHashes) {
  if (!Array.isArray(gallery)) {
    return [];
  }

  const processedItems = [];
  for (let i = 0; i < gallery.length; i++) {
    const item = gallery[i];
    if (item.image) {
      const processedImage = await processImageField(
        item.image,
        `gallery-${i}`,
        homepageHashes
      );
      if (processedImage) {
        processedItems.push({
          ...item,
          imageUrl: processedImage,
        });
      }
    }
  }

  return processedItems;
}

async function exportContent() {
  console.log('🔄 Exporting content from Sanity...');
  console.log(
    '🔑 Project ID:',
    process.env.SANITY_PROJECT_ID || 'your-project-id'
  );
  console.log('🗄️ Dataset:', process.env.SANITY_DATASET || 'production');
  console.log('🔒 Token available:', !!process.env.SANITY_TOKEN);

  // Load existing homepage asset hashes
  let homepageHashes = loadHomepageHashes();
  console.log(
    '📋 Loaded',
    Object.keys(homepageHashes).length,
    'existing homepage asset hashes'
  );

  try {
    // Fetch homepage, properties, and tracking scripts in parallel to reduce round trips
    console.log(
      '📊 Running parallel queries for homepage, properties, and tracking scripts...'
    );
    const [homepage, properties, trackingScripts] = await Promise.all([
      client.fetch(`*[_type == "homepage"][0]`),
      client.fetch(
        `*[_type == "property" && !(_id in path("drafts.**")) && pinOnly != true] | order(name asc)`
      ),
      client.fetch(
        `*[_type == "trackingScript" && !(_id in path("drafts.**")) && enabled == true] | order(scriptName asc)`
      ),
    ]);

    console.log(
      '📥 Query results:',
      homepage ? 'Found homepage document' : 'No homepage document found',
      `| Found ${properties?.length || 0} properties`,
      `| Found ${trackingScripts?.length || 0} enabled tracking scripts`
    );

    if (homepage) {
      console.log('🖼️  Downloading and processing images and videos...');

      // Process the new schema structure with backward compatibility
      // Use parallel processing for site images
      const [siteImages, heroBackgroundImage, heroVideos] = await Promise.all([
        // Process site images in parallel
        Promise.all([
          processImageField(
            homepage.siteImages?.favicon,
            'site-favicon',
            homepageHashes
          ),
          processImageField(
            homepage.siteImages?.logo,
            'site-logo',
            homepageHashes
          ),
          processImageField(
            homepage.siteImages?.mobileMenuIcon,
            'site-menu-icon',
            homepageHashes
          ),
        ]).then(([favicon, logo, mobileMenuIcon]) => ({
          favicon,
          logo,
          mobileMenuIcon,
        })),

        // Process hero background image
        processImageField(
          homepage.hero?.backgroundImage,
          'hero-background',
          homepageHashes
        ),

        // Process hero videos
        processHeroVideos(homepage.hero?.videos, homepageHashes),
      ]);

      const processedHomepage = {
        ...homepage,

        // Use processed site images
        siteImages,

        // Process hero section with new structure
        hero: {
          ...homepage.hero,
          backgroundImage: heroBackgroundImage,
          videos: heroVideos,
        },

        // Process service images for the new servicesSection structure
        servicesSection: {
          ...homepage.servicesSection,
          mainServices: {
            ...homepage.servicesSection?.mainServices,
            leasingService: {
              ...homepage.servicesSection?.mainServices?.leasingService,
              image: homepage.servicesSection?.mainServices?.leasingService
                ?.image
                ? await processImageField(
                    homepage.servicesSection.mainServices.leasingService.image,
                    'service-leasing',
                    homepageHashes
                  )
                : null,
            },
            developmentService: {
              ...homepage.servicesSection?.mainServices?.developmentService,
              mainImage: homepage.servicesSection?.mainServices
                ?.developmentService?.mainImage
                ? await processImageField(
                    homepage.servicesSection.mainServices.developmentService
                      .mainImage,
                    'service-development-main',
                    homepageHashes
                  )
                : null,
              smallImage1: homepage.servicesSection?.mainServices
                ?.developmentService?.smallImage1
                ? await processImageField(
                    homepage.servicesSection.mainServices.developmentService
                      .smallImage1,
                    'service-development-small1',
                    homepageHashes
                  )
                : null,
              smallImage2: homepage.servicesSection?.mainServices
                ?.developmentService?.smallImage2
                ? await processImageField(
                    homepage.servicesSection.mainServices.developmentService
                      .smallImage2,
                    'service-development-small2',
                    homepageHashes
                  )
                : null,
            },
            constructionService: {
              ...homepage.servicesSection?.mainServices?.constructionService,
              image: homepage.servicesSection?.mainServices?.constructionService
                ?.image
                ? await processImageField(
                    homepage.servicesSection.mainServices.constructionService
                      .image,
                    'service-construction',
                    homepageHashes
                  )
                : null,
            },
            siteSelectionService: {
              ...homepage.servicesSection?.mainServices?.siteSelectionService,
              video: homepage.servicesSection?.mainServices
                ?.siteSelectionService?.video
                ? await processVideoField(
                    homepage.servicesSection.mainServices.siteSelectionService
                      .video,
                    'service-siteselection',
                    homepageHashes
                  )
                : null,
            },
          },
        },

        // Process gallery images (if they exist)
        galleryImages: await processGallery(
          homepage.pageImages?.gallery || homepage.gallery,
          homepageHashes
        ),
      };

      // Save updated homepage asset hashes
      saveHomepageHashes(homepageHashes);
      console.log(
        '💾 Saved',
        Object.keys(homepageHashes).length,
        'homepage asset hashes'
      );

      // Save to JSON file for static backup
      const outputPath = join(
        process.cwd(),
        'build',
        'src',
        '_data',
        'homepage-backup.json'
      );
      writeFileSync(outputPath, JSON.stringify(processedHomepage, null, 2));
      console.log('✅ Homepage content exported successfully');
      console.log('📁 Saved to:', outputPath);
      console.log('📊 Exported data preview:');
      console.log('   Title:', processedHomepage.title || 'Not set');
      console.log(
        '   Hero heading line1:',
        processedHomepage.hero?.heading?.line1 || 'Not set'
      );
      console.log(
        '   Hero heading line2:',
        processedHomepage.hero?.heading?.line2 || 'Not set'
      );
      console.log(
        '   Hero heading line3:',
        processedHomepage.hero?.heading?.line3 || 'Not set'
      );
      console.log(
        '   Hero heading line4:',
        processedHomepage.hero?.heading?.line4 || 'Not set'
      );
      console.log(
        '   Site logo URL:',
        processedHomepage.siteImages?.logo?.url || 'Not set'
      );
      console.log(
        '   Favicon URL:',
        processedHomepage.siteImages?.favicon?.url || 'Not set'
      );
      console.log(
        '   Mobile menu icon:',
        processedHomepage.siteImages?.mobileMenuIcon?.url || 'Not set'
      );
      console.log(
        '   Service images processed:',
        Object.keys(processedHomepage.serviceImages || {}).length
      );
      console.log('   Legacy services structure created for compatibility');
      console.log(
        '   Gallery images count:',
        processedHomepage.galleryImages?.length || 0
      );
    } else {
      console.log('⚠️  No homepage content found in Sanity');
      console.log('💡 This might mean:');
      console.log('   - No homepage document exists in Sanity');
      console.log('   - The document has a different _type');
      console.log('   - There are permission issues');
    }

    // Process properties (already fetched in parallel)
    console.log('🏢 Processing properties...');
    if (properties && properties.length > 0) {
      // Transform properties to match expected JSON structure
      const processedProperties = {
        properties: properties.map((property) => ({
          id: property.id,
          name: property.name,
          address: property.address,
          lat: property.coordinates?.lat || null,
          lng: property.coordinates?.lng || null,
          type: property.type,
          lot_size: property.lot_size || null,
          availability: property.availability,
          year_built: property.year_built || null,
          size: property.size,
          available_space: property.available_space,
          co_tenants: property.co_tenants || '',
          description: property.description || '',
        })),
      };

      // Save properties to JSON file
      const propertiesOutputPath = join(process.cwd(), 'properties.json');
      writeFileSync(
        propertiesOutputPath,
        JSON.stringify(processedProperties, null, 2)
      );

      console.log('✅ Properties content exported successfully');
      console.log('📁 Saved to:', propertiesOutputPath);
      console.log('📊 Properties export summary:');
      console.log(
        `   Total properties: ${processedProperties.properties.length}`
      );

      // Count by availability status
      const statusCounts = processedProperties.properties.reduce(
        (acc, prop) => {
          acc[prop.availability] = (acc[prop.availability] || 0) + 1;
          return acc;
        },
        {}
      );

      Object.entries(statusCounts).forEach(([status, count]) => {
        console.log(`   ${status}: ${count}`);
      });
    } else {
      console.log('⚠️  No properties found in Sanity');
      console.log('💡 This might mean:');
      console.log('   - No property documents exist in Sanity');
      console.log('   - The documents have a different _type');
      console.log('   - There are permission issues');

      // Create empty properties.json to prevent build issues
      const emptyProperties = { properties: [] };
      const propertiesOutputPath = join(process.cwd(), 'properties.json');
      writeFileSync(
        propertiesOutputPath,
        JSON.stringify(emptyProperties, null, 2)
      );
      console.log('📁 Created empty properties.json file');
    }

    // Process tracking scripts
    console.log('📊 Processing tracking scripts...');
    if (trackingScripts && trackingScripts.length > 0) {
      // Group scripts by location
      const headerScripts = trackingScripts.filter(
        (script) => script.location === 'header'
      );
      const footerScripts = trackingScripts.filter(
        (script) => script.location === 'footer'
      );

      // Create static HTML files for header scripts (following header pattern)
      const headerScriptsHtml = headerScripts
        .map((script) => script.scriptCode)
        .join('\n');
      const headerScriptsPath = join(
        process.cwd(),
        'components',
        'header-scripts.html'
      );
      writeFileSync(headerScriptsPath, headerScriptsHtml);
      console.log(
        `✅ Created header scripts HTML file with ${headerScripts.length} scripts`
      );

      // Create static HTML files for footer scripts (following header pattern)
      const footerScriptsHtml = footerScripts
        .map((script) => script.scriptCode)
        .join('\n');
      const footerScriptsPath = join(
        process.cwd(),
        'components',
        'footer-scripts.html'
      );
      writeFileSync(footerScriptsPath, footerScriptsHtml);
      console.log(
        `✅ Created footer scripts HTML file with ${footerScripts.length} scripts`
      );

      console.log('📊 Tracking scripts export summary:');
      console.log(`   Header scripts: ${headerScripts.length}`);
      console.log(`   Footer scripts: ${footerScripts.length}`);
    } else {
      console.log('⚠️  No enabled tracking scripts found in Sanity');

      // Create empty HTML files to prevent build issues (following header pattern)
      const emptyHeaderScriptsPath = join(
        process.cwd(),
        'components',
        'header-scripts.html'
      );
      const emptyFooterScriptsPath = join(
        process.cwd(),
        'components',
        'footer-scripts.html'
      );
      writeFileSync(
        emptyHeaderScriptsPath,
        '<!-- No header scripts enabled -->'
      );
      writeFileSync(
        emptyFooterScriptsPath,
        '<!-- No footer scripts enabled -->'
      );
      console.log(
        '📁 Created empty header-scripts.html and footer-scripts.html files'
      );
    }

    // Process videos with FFmpeg optimization
    console.log('🎬 Processing videos with FFmpeg...');
    try {
      await processVideos();
    } catch (error) {
      console.warn('⚠️  Video processing failed:', error.message);
      console.log('💡 Videos will be used as-is from Sanity');
    }

    console.log('✅ Content export complete!');
  } catch (error) {
    console.error('❌ Error exporting content:');
    console.error('   Message:', error.message);
    console.error('   Stack:', error.stack);
    console.error('💡 Common causes:');
    console.error('   - Missing SANITY_TOKEN environment variable');
    console.error('   - Invalid project ID or dataset');
    console.error('   - Network connectivity issues');
    console.error('   - Sanity API token lacks required permissions');
    process.exit(1);
  }
}

// Run the export function
exportContent();

export default exportContent;

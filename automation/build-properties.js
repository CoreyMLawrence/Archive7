import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import {
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  unlinkSync,
  readFileSync,
  rmSync,
  renameSync,
} from 'fs';
import { join, extname, dirname } from 'path';
import { fetch } from 'undici';
import crypto from 'crypto';
import nunjucks from 'nunjucks';
import 'dotenv/config';
import { generateTimestamp } from './image-timestamp-utils.js';
import { SitemapGenerator } from './sitemap-generator.js';
import { SEOEnhancer } from './seo-enhancer.js';
import { generateRelatedProperties } from './generate-related-properties.js';
import { processVideos } from './process-videos.js';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
});

// Create image URL builder
const builder = imageUrlBuilder(client);

function urlFor(source) {
  return builder.image(source);
}

// Configure Nunjucks
const templateDir = join(process.cwd(), 'build', 'src');
nunjucks.configure(templateDir, { autoescape: false });

// Helper function to sanitize property IDs for folder names
function sanitizePropertyId(slug, name) {
  const base = slug || name || '';
  return base
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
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

// Helper function to calculate hash from URL without downloading
async function calculateUrlHash(url) {
  if (!url) return null;

  try {
    const response = await fetch(url);
    if (!response.ok) return null;

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return crypto.createHash('md5').update(buffer).digest('hex');
  } catch (error) {
    return null;
  }
}

// Helper function to download and save an asset with hash check
async function downloadAssetWithHash(
  url,
  filename,
  propertyDir,
  expectedHash = null
) {
  if (!url) return null;

  const filePath = join(propertyDir, filename);

  // Calculate hash from URL first (before downloading)
  const urlHash = await calculateUrlHash(url);

  // If we have an expected hash and it matches the URL hash, skip download
  if (expectedHash && urlHash && urlHash === expectedHash) {
    console.log(`✓ File unchanged: ${filename}`);
    return filename;
  }

  try {
    console.log(`📥 Downloading: ${filename}`);
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️  Failed to download ${filename}: ${response.status}`);
      return null;
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    writeFileSync(filePath, buffer);

    console.log(`✓ Downloaded: ${filename}`);
    return filename;
  } catch (error) {
    console.warn(`⚠️  Failed to download ${filename}:`, error.message);
    return null;
  }
}

// Helper function to process property media (images and videos)
async function processPropertyMedia(media, propertyDir, fileHashes) {
  if (!media || !Array.isArray(media)) media = [];

  // Build the new asset ID list from Sanity
  const newAssetIds = media.map(
    (item) => item?.asset?._ref || item?.asset?._id || ''
  );
  const prevAssetIds = fileHashes._mediaAssetIds || [];
  let forceRedownload = false;

  // If the asset ID list or order has changed (including removals), force redownload
  if (
    newAssetIds.length !== prevAssetIds.length ||
    newAssetIds.some((id, i) => id !== prevAssetIds[i])
  ) {
    forceRedownload = true;
    // Remove all existing numbered media files
    const existingFiles = readdirSync(propertyDir);
    for (const file of existingFiles) {
      if (/^\d+\.(webp|mp4|webm|ogg|mov)$/.test(file)) {
        try {
          unlinkSync(join(propertyDir, file));
        } catch (e) {
          console.warn(`⚠️  Could not delete old media file: ${file}`);
        }
      }
    }
    // Also remove old media hashes for removed files
    Object.keys(fileHashes).forEach((key) => {
      if (/^(image|video)_\d+$/.test(key)) {
        delete fileHashes[key];
      }
    });
  }

  const processedMedia = [];
  for (let i = 0; i < media.length; i++) {
    const item = media[i];
    if (!item || !item.asset || !item.asset._ref) continue;

    try {
      // Check if this is a video file
      const isVideo =
        item._type === 'file' || item.asset._ref.includes('file-');

      if (isVideo) {
        // Process video file
        const ref = item.asset._ref || item.asset._id;
        const videoUrl = `https://cdn.sanity.io/files/${client.config().projectId}/${client.config().dataset}/${ref.replace('file-', '').replace('-mp4', '.mp4').replace('-webm', '.webm').replace('-ogg', '.ogg').replace('-mov', '.mov')}`;

        // Determine file extension from the URL
        let extension = 'mp4'; // default
        if (videoUrl.includes('.webm')) extension = 'webm';
        else if (videoUrl.includes('.ogg')) extension = 'ogg';
        else if (videoUrl.includes('.mov')) extension = 'mov';

        const filename = `${i + 1}.${extension}`;
        const propertyId = propertyDir.split('/').pop();
        const hashKey = `properties/${propertyId}/${filename}`;

        let downloaded = null;
        if (forceRedownload) {
          downloaded = await downloadAssetWithHash(
            videoUrl,
            filename,
            propertyDir,
            null
          );
        } else {
          downloaded = await downloadAssetWithHash(
            videoUrl,
            filename,
            propertyDir,
            fileHashes[hashKey]
          );
        }

        if (downloaded) {
          processedMedia.push({
            filename: downloaded,
            type: 'video',
            index: i,
          });
          // For videos, update hash to the URL hash (original file hash)
          // This ensures we track the original file, not the optimized version
          const urlHash = await calculateUrlHash(videoUrl);
          if (urlHash) {
            fileHashes[hashKey] = urlHash;
          }
        }
      } else {
        // Process image file
        const imageUrl = urlFor(item).format('webp').quality(90).url();
        const filename = `${i + 1}.webp`;
        const hashKey = `image_${i + 1}`;

        let downloaded = null;
        if (forceRedownload) {
          downloaded = await downloadAssetWithHash(
            imageUrl,
            filename,
            propertyDir,
            null
          );
        } else {
          downloaded = await downloadAssetWithHash(
            imageUrl,
            filename,
            propertyDir,
            fileHashes[hashKey]
          );
        }

        if (downloaded) {
          processedMedia.push({
            filename: downloaded,
            type: 'image',
            alt: item.alt || '',
          });
          // Update hash to the URL hash (original file hash)
          const urlHash = await calculateUrlHash(imageUrl);
          if (urlHash) {
            fileHashes[hashKey] = urlHash;
          }
        }
      }
    } catch (error) {
      console.warn(`⚠️  Failed to process media item ${i + 1}:`, error.message);
    }
  }

  // Always update the asset ID list for next build
  fileHashes._mediaAssetIds = newAssetIds;
  return processedMedia;
}

// Helper function to process property PDF
async function processPropertyPDF(
  pdfAsset,
  propertyDir,
  fileHashes,
  propertyId
) {
  if (!pdfAsset || !pdfAsset.asset) return null;

  try {
    const ref = pdfAsset.asset._ref || pdfAsset.asset._id;
    if (!ref) return null;

    const pdfUrl = `https://cdn.sanity.io/files/${client.config().projectId}/${client.config().dataset}/${ref.replace('file-', '').replace('-pdf', '.pdf')}`;
    const filename = `${propertyId}.pdf`;
    const hashKey = 'pdf_brochure';

    // Clean up any old PDF files with different names
    const existingFiles = readdirSync(propertyDir);
    for (const file of existingFiles) {
      if (file.endsWith('.pdf') && file !== filename) {
        try {
          unlinkSync(join(propertyDir, file));
          console.log(`🗑️  Removed old PDF: ${file}`);
        } catch (e) {
          console.warn(`⚠️  Could not delete old PDF file: ${file}`);
        }
      }
    }

    const downloaded = await downloadAssetWithHash(
      pdfUrl,
      filename,
      propertyDir,
      fileHashes[hashKey]
    );

    if (downloaded) {
      // Update hash to the URL hash (original file hash)
      const urlHash = await calculateUrlHash(pdfUrl);
      if (urlHash) {
        fileHashes[hashKey] = urlHash;
      }
      return filename;
    }
  } catch (error) {
    console.warn('⚠️  Failed to process PDF:', error.message);
  }

  return null;
}

// Helper function to process broker image
async function processBrokerImage(broker, propertyDir, fileHashes) {
  if (!broker || !broker.photo || !broker.photo.asset) return null;

  try {
    const imageUrl = urlFor(broker.photo).format('webp').quality(90).url();
    const filename = 'broker-photo.webp';
    const hashKey = 'broker_photo';

    const downloaded = await downloadAssetWithHash(
      imageUrl,
      filename,
      propertyDir,
      fileHashes[hashKey]
    );

    if (downloaded) {
      // Update hash to the URL hash (original file hash)
      const urlHash = await calculateUrlHash(imageUrl);
      if (urlHash) {
        fileHashes[hashKey] = urlHash;
      }
      return filename;
    }
  } catch (error) {
    console.warn('⚠️  Failed to process broker image:', error.message);
  }

  return null;
}

// Load and save file hashes
function loadFileHashes(propertyDir) {
  const hashFile = join(propertyDir, '.file-hashes.json');
  try {
    if (existsSync(hashFile)) {
      return JSON.parse(readFileSync(hashFile, 'utf-8'));
    }
  } catch (error) {
    console.warn('⚠️  Failed to load file hashes:', error.message);
  }
  return {};
}

function saveFileHashes(propertyDir, hashes) {
  const hashFile = join(propertyDir, '.file-hashes.json');
  try {
    writeFileSync(hashFile, JSON.stringify(hashes, null, 2));
  } catch (error) {
    console.warn('⚠️  Failed to save file hashes:', error.message);
  }
}

// Configure Nunjucks to use the build/src directory for templates
nunjucks.configure(join(process.cwd(), 'build', 'src'), { autoescape: true });

// Generate property page HTML using Nunjucks template
function renderPropertyHTML(
  property,
  media,
  pdfFilename,
  broker,
  brokerImageFilename,
  relatedProperties = []
) {
  const templateData = {
    property: {
      ...property,
      media: media,
      brochure: pdfFilename ? true : false,
      broker: broker
        ? {
            ...broker,
            photo: brokerImageFilename ? brokerImageFilename : null,
          }
        : null,
    },
    relatedProperties: relatedProperties,
    buildTimestamp: generateTimestamp(),
  };

  return nunjucks.render('property.njk', templateData);
}

// Main function to build properties
async function buildProperties() {
  console.log('🏗️  Building property pages from Sanity...');

  try {
    // Fetch all properties from Sanity
    const query = `*[_type == "property"] | order(name asc) {
      _id,
      id,
      name,
      slug,
      address,
      lat,
      lng,
      availability,
      size,
      availableSpace,
      coTenants,
      description,
      images[]{
        asset,
        alt
      },
      brochure{
        asset
      },
      broker->{
        firstName,
        lastName,
        title,
        photo,
        email,
        phone,
        contact_info
      }
    }`;

    console.log('📊 Fetching properties from Sanity...');
    const sanityProperties = await client.fetch(query);
    console.log(`📋 Found ${sanityProperties.length} properties in Sanity`);

    // Generate related properties data BEFORE building property pages
    console.log('\n🔗 Generating related properties...');
    try {
      await generateRelatedProperties();
      console.log('✅ Related properties generation completed!');
    } catch (error) {
      console.warn('⚠️  Related properties generation failed:', error.message);
    }

    // Load existing properties.json for comparison
    const propertiesJsonPath = join(process.cwd(), 'properties.json');
    let existingProperties = [];

    try {
      if (existsSync(propertiesJsonPath)) {
        const existingData = JSON.parse(
          readFileSync(propertiesJsonPath, 'utf-8')
        );
        existingProperties = existingData.properties || [];
      }
    } catch (error) {
      console.warn(
        '⚠️  Could not load existing properties.json:',
        error.message
      );
    }

    // Get existing property directories
    const propertiesDir = join(process.cwd(), 'properties');
    if (!existsSync(propertiesDir)) {
      mkdirSync(propertiesDir, { recursive: true });
    }

    const existingDirs = readdirSync(propertiesDir, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);

    // Build updated properties array and process each property
    const updatedProperties = [];
    const processedDirs = new Set();
    for (const sanityProperty of sanityProperties) {
      // Use the exact id field from Sanity (no sanitation)
      const propertyId = sanityProperty.id;
      if (!propertyId) {
        console.warn(`⚠️  Property ${sanityProperty.name} has no id, skipping`);
        continue;
      }

      // Check if property has necessary details for property.njk template
      if (
        !sanityProperty.name ||
        !sanityProperty.address ||
        !sanityProperty.description
      ) {
        console.warn(
          `⚠️  Property ${propertyId} missing required fields (name, address, or description), skipping`
        );
        continue;
      }

      const propertyDir = join(propertiesDir, propertyId);
      processedDirs.add(propertyId);

      // Create property directory
      if (!existsSync(propertyDir)) {
        mkdirSync(propertyDir, { recursive: true });
        console.log(`📁 Created directory: properties/${propertyId}`);
      }

      // Load existing file hashes
      const fileHashes = loadFileHashes(propertyDir);

      console.log(`\n🏠 Processing: ${sanityProperty.name}`);

      // Process media (images and videos)
      const media = await processPropertyMedia(
        sanityProperty.images,
        propertyDir,
        fileHashes
      );

      // Process PDF brochure
      const pdfFilename = await processPropertyPDF(
        sanityProperty.brochure,
        propertyDir,
        fileHashes,
        propertyId
      );

      // Process broker image
      const brokerImageFilename = await processBrokerImage(
        sanityProperty.broker,
        propertyDir,
        fileHashes
      );

      // Save updated file hashes
      saveFileHashes(propertyDir, fileHashes);

      // Create the property data object
      const propertyData = {
        id: propertyId,
        name: sanityProperty.name,
        address: sanityProperty.address,
        lat: sanityProperty.lat?.toString() || '',
        lng: sanityProperty.lng?.toString() || '',
        lot_size: null,
        availability: sanityProperty.availability || 'Available',
        year_built: null,
        size: sanityProperty.size || '',
        available_space: sanityProperty.availableSpace || '',
        co_tenants: sanityProperty.coTenants || '',
        description: sanityProperty.description || '',
      };

      updatedProperties.push(propertyData);

      // Load related properties data if available
      let relatedProperties = [];
      const relatedPropertiesPath = join(
        process.cwd(),
        'related-properties.json'
      );
      if (existsSync(relatedPropertiesPath)) {
        try {
          const relatedData = JSON.parse(
            readFileSync(relatedPropertiesPath, 'utf-8')
          );
          relatedProperties = relatedData[propertyId] || [];
        } catch (error) {
          console.warn(
            `⚠️  Could not load related properties for ${propertyId}:`,
            error.message
          );
        }
      }

      // Generate the HTML page using Nunjucks template
      const htmlContent = renderPropertyHTML(
        propertyData,
        media,
        pdfFilename,
        sanityProperty.broker,
        brokerImageFilename,
        relatedProperties
      );
      const htmlPath = join(propertyDir, 'index.html');

      try {
        writeFileSync(htmlPath, htmlContent);
        console.log(`✓ Generated: properties/${propertyId}/index.html`);
      } catch (error) {
        console.warn(
          `⚠️  Failed to write HTML for ${propertyId}:`,
          error.message
        );
        // Try to write to a temporary file first, then rename synchronously
        try {
          const tempPath = htmlPath + '.tmp';
          writeFileSync(tempPath, htmlContent);

          // Remove existing file if it exists
          if (existsSync(htmlPath)) {
            try {
              unlinkSync(htmlPath);
            } catch (unlinkError) {
              // If we can't delete the existing file, try to overwrite it
              console.warn(
                `⚠️  Could not delete existing file for ${propertyId}, attempting overwrite`
              );
            }
          }

          // Rename temp file to final location
          renameSync(tempPath, htmlPath);
          console.log(
            `✓ Generated: properties/${propertyId}/index.html (via temp file)`
          );
        } catch (tempError) {
          console.error(
            `❌ Failed to write HTML for ${propertyId} even with temp file:`,
            tempError.message
          );
        }
      }

      // Copy property-page.css if it doesn't exist
      const cssPath = join(propertyDir, 'property-page.css');
      if (!existsSync(cssPath)) {
        const templateCssPath = join(
          process.cwd(),
          'automation',
          'templates',
          'property-page.css'
        );
        if (existsSync(templateCssPath)) {
          const cssContent = readFileSync(templateCssPath, 'utf-8');
          writeFileSync(cssPath, cssContent);
          console.log(
            `✓ Copied CSS: properties/${propertyId}/property-page.css`
          );
        }
      }
    }

    // Remove directories for properties that no longer exist in Sanity
    const reservedDirs = ['css', 'js']; // Add more if needed
    for (const existingDir of existingDirs) {
      if (reservedDirs.includes(existingDir)) continue; // Never delete reserved dirs
      if (!processedDirs.has(existingDir)) {
        const dirPath = join(propertiesDir, existingDir);
        console.log(
          `🗑️  Removing obsolete property: properties/${existingDir}`
        );
        // Remove all files and subdirectories in the directory
        try {
          rmSync(dirPath, { recursive: true, force: true });
        } catch (e) {
          console.warn(`⚠️  Could not delete directory: ${dirPath}`);
        }
      }
    }

    console.log('\n🎉 Property build complete!');

    // Process videos with FFmpeg optimization
    console.log('\n🎬 Processing property videos with FFmpeg...');
    try {
      await processVideos();
    } catch (error) {
      console.warn('⚠️  Property video processing failed:', error.message);
      console.log('💡 Property videos will be used as-is from Sanity');
    }

    // Enhance SEO for properties index
    console.log('\n🚀 Enhancing SEO...');
    try {
      const seoEnhancer = new SEOEnhancer();
      const seoSuccess = await seoEnhancer.enhance();
      if (seoSuccess) {
        console.log('✅ SEO enhancement completed!');
      } else {
        console.warn('⚠️  SEO enhancement failed, but continuing...');
      }
    } catch (error) {
      console.warn('⚠️  SEO enhancement error:', error.message);
    }

    // Generate sitemap after properties are built
    console.log('\n🗺️  Generating sitemap...');
    try {
      const sitemapGenerator = new SitemapGenerator();
      const sitemapSuccess = await sitemapGenerator.generate();
      if (sitemapSuccess) {
        console.log('✅ Sitemap generated successfully!');
      } else {
        console.warn('⚠️  Sitemap generation failed, but continuing...');
      }
    } catch (error) {
      console.warn('⚠️  Sitemap generation error:', error.message);
    }
  } catch (error) {
    console.error('❌ Error building properties:', error);
    process.exit(1);
  }
}

// Run the build
buildProperties();

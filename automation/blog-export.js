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
import { join } from 'path';
import { fetch } from 'undici';
import 'dotenv/config';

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

console.log('📝 Starting Blog Export...\n');

// Define directories
const buildDataDir = join(process.cwd(), 'build', 'src', '_data');
const blogImagesDir = join(
  process.cwd(),
  'build',
  'src',
  'sanity-images',
  'blog'
);
const authorImagesDir = join(
  process.cwd(),
  'build',
  'src',
  'sanity-images',
  'authors'
);

// Ensure directories exist
[buildDataDir, blogImagesDir, authorImagesDir].forEach((dir) => {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// Load or initialize file hashes for change detection
const hashFilePath = join(process.cwd(), '.blog-hashes.json');
let fileHashes = {};
if (existsSync(hashFilePath)) {
  try {
    fileHashes = JSON.parse(readFileSync(hashFilePath, 'utf-8'));
    console.log('📋 Loaded existing file hashes for blog assets');
  } catch (error) {
    console.warn('⚠️  Could not load file hashes, starting fresh');
    fileHashes = {};
  }
}

// Helper function to download and save an asset with CMS asset ID check
async function downloadAssetWithCMSAssetId(
  url,
  filename,
  targetDir,
  storedAssetId = null,
  currentAssetId = null
) {
  if (!url) return { filename: null, hash: null };

  const filePath = join(targetDir, filename);

  // If we have a stored asset ID and it matches current, and file exists, skip download
  if (
    existsSync(filePath) &&
    storedAssetId &&
    storedAssetId === currentAssetId
  ) {
    console.log(`✓ File unchanged: ${filename}`);
    return { filename: filename, hash: currentAssetId };
  }

  try {
    console.log(`📥 Downloading: ${filename}`);
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️  Failed to download ${filename}: ${response.status}`);
      return { filename: null, hash: null };
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    writeFileSync(filePath, buffer);

    console.log(`✓ Downloaded: ${filename}`);
    return { filename: filename, hash: currentAssetId };
  } catch (error) {
    console.warn(`⚠️  Failed to download ${filename}:`, error.message);
    return { filename: null, hash: null };
  }
}

// Helper function to convert Portable Text to plain text for word count
function portableTextToPlainText(blocks) {
  if (!blocks || !Array.isArray(blocks)) return '';

  return blocks
    .filter((block) => block._type === 'block' && block.children)
    .map((block) =>
      block.children
        .filter((child) => child._type === 'span' && child.text)
        .map((child) => child.text)
        .join('')
    )
    .join('\n');
}

// Helper function to calculate reading time (200 words per minute)
function calculateReadingTime(wordCount) {
  return Math.ceil(wordCount / 200);
}

// GROQ Queries
const queries = {
  // All published posts with full details
  allPosts: `
    *[_type == "post" && defined(slug.current) && publishedAt < now() && !(_id in path("drafts.**"))]
    | order(publishedAt desc) {
      _id,
      _createdAt,
      _updatedAt,
      title,
      "slug": slug.current,
      excerpt,
      publishedAt,
      featured,
      pillarContent,
      mainImage{
        "assetId": asset._ref,
        alt,
        caption,
        asset->{
          _id,
          url,
          metadata{
            dimensions
          }
        }
      },
      body,
      "author": author->{
        _id,
        name,
        "slug": slug.current,
        role,
        bio,
        expertise,
        "imageRef": image.asset._ref
      },
      "categories": categories[]->{
        _id,
        title,
        "slug": slug.current,
        color,
        description
      },
      "relatedPosts": relatedPosts[]->{
        _id,
        title,
        "slug": slug.current,
        excerpt,
        publishedAt,
        mainImage{
          "assetId": asset._ref,
          alt
        }
      },
      seoTitle,
      seoDescription,
      focusKeyword,
      featuredSnippet,
      canonicalUrl,
      noIndex,
      ctaType,
      ctaHeadline,
      gatedContentUrl
    }
  `,

  // All authors
  allAuthors: `
    *[_type == "author"] | order(name asc) {
      _id,
      name,
      "slug": slug.current,
      role,
      bio,
      bioLong,
      expertise,
      linkedin,
      email,
      featured,
      image{
        "assetId": asset._ref,
        alt,
        asset->{
          _id,
          url,
          metadata{
            dimensions
          }
        }
      }
    }
  `,

  // All categories
  allCategories: `
    *[_type == "category"] | order(order asc) {
      _id,
      title,
      "slug": slug.current,
      description,
      color,
      seoTitle,
      seoDescription,
      featured,
      order
    }
  `,

  // Blog settings singleton
  blogSettings: `
    *[_type == "blogSettings"][0] {
      siteTitle,
      siteDescription,
      postsPerPage,
      showReadingTime,
      showAuthorBio,
      showRelatedPosts,
      enableComments,
      socialSharing,
      newsletter,
      seo{
        metaTitle,
        metaDescription,
        ogImage{
          "assetId": asset._ref,
          asset->{
            _id,
            url
          }
        },
        twitterHandle
      },
      analytics,
      "featuredCategories": featuredCategories[]->{
        _id,
        title,
        "slug": slug.current,
        color
      },
      heroContent
    }
  `,
};

// Fetch all blog data
console.log('\n📥 Fetching blog data from Sanity...\n');

async function fetchBlogData() {
  try {
    const [posts, authors, categories, settings] = await Promise.all([
      client.fetch(queries.allPosts),
      client.fetch(queries.allAuthors),
      client.fetch(queries.allCategories),
      client.fetch(queries.blogSettings),
    ]);

    console.log(`✅ Fetched ${posts.length} posts`);
    console.log(`✅ Fetched ${authors.length} authors`);
    console.log(`✅ Fetched ${categories.length} categories`);
    console.log(`✅ Fetched blog settings\n`);

    return { posts, authors, categories, settings };
  } catch (error) {
    console.error('❌ Error fetching blog data:', error);
    process.exit(1);
  }
}

// Process post images
async function processPostImages(posts) {
  console.log('\n📸 Processing blog post images...\n');

  const newHashes = {};

  for (const post of posts) {
    if (post.mainImage && post.mainImage.assetId) {
      const assetId = post.mainImage.assetId;
      const hashKey = `post_${post._id}_mainImage`;
      const storedAssetId = fileHashes[hashKey];

      // Generate filename from post slug
      const filename = `${post.slug}.webp`;

      // Get optimized image URL
      const imageUrl = urlFor(post.mainImage)
        .format('webp')
        .quality(90)
        .width(1200)
        .url();

      const result = await downloadAssetWithCMSAssetId(
        imageUrl,
        filename,
        blogImagesDir,
        storedAssetId,
        assetId
      );

      if (result.hash) {
        newHashes[hashKey] = result.hash;
        post.mainImage.localPath = `sanity-images/blog/${filename}`;
      }
    }

    // Process inline images in body content
    if (post.body && Array.isArray(post.body)) {
      let imageIndex = 0;
      for (const block of post.body) {
        if (block._type === 'image' && block.asset && block.asset._ref) {
          imageIndex++;
          const assetId = block.asset._ref;
          const hashKey = `post_${post._id}_body_image_${imageIndex}`;
          const storedAssetId = fileHashes[hashKey];

          const filename = `${post.slug}-inline-${imageIndex}.webp`;

          const imageUrl = urlFor(block)
            .format('webp')
            .quality(85)
            .width(1000)
            .url();

          const result = await downloadAssetWithCMSAssetId(
            imageUrl,
            filename,
            blogImagesDir,
            storedAssetId,
            assetId
          );

          if (result.hash) {
            newHashes[hashKey] = result.hash;
            block.localPath = `sanity-images/blog/${filename}`;
          }
        }
      }
    }
  }

  return newHashes;
}

// Process author images
async function processAuthorImages(authors) {
  console.log('\n👤 Processing author images...\n');

  const newHashes = {};

  for (const author of authors) {
    if (author.image && author.image.assetId) {
      const assetId = author.image.assetId;
      const hashKey = `author_${author._id}_image`;
      const storedAssetId = fileHashes[hashKey];

      const filename = `${author.slug}.webp`;

      const imageUrl = urlFor(author.image)
        .format('webp')
        .quality(90)
        .width(400)
        .height(400)
        .fit('crop')
        .url();

      const result = await downloadAssetWithCMSAssetId(
        imageUrl,
        filename,
        authorImagesDir,
        storedAssetId,
        assetId
      );

      if (result.hash) {
        newHashes[hashKey] = result.hash;
        author.image.localPath = `sanity-images/authors/${filename}`;
      }
    }
  }

  return newHashes;
}

// Process blog settings OG image
async function processBlogSettingsImage(settings) {
  if (!settings || !settings.seo || !settings.seo.ogImage) return {};

  console.log('\n🖼️  Processing blog settings OG image...\n');

  const newHashes = {};

  if (settings.seo.ogImage.assetId) {
    const assetId = settings.seo.ogImage.assetId;
    const hashKey = 'blog_settings_og_image';
    const storedAssetId = fileHashes[hashKey];

    const filename = 'blog-og-default.webp';

    const imageUrl = urlFor(settings.seo.ogImage)
      .format('webp')
      .quality(90)
      .width(1200)
      .height(630)
      .url();

    const result = await downloadAssetWithCMSAssetId(
      imageUrl,
      filename,
      blogImagesDir,
      storedAssetId,
      assetId
    );

    if (result.hash) {
      newHashes[hashKey] = result.hash;
      settings.seo.ogImage.localPath = `sanity-images/blog/${filename}`;
    }
  }

  return newHashes;
}

// Enhance posts with calculated fields
function enhancePosts(posts) {
  console.log('\n🔧 Enhancing posts with calculated fields...\n');

  return posts.map((post) => {
    // Calculate word count and reading time
    const plainText = portableTextToPlainText(post.body);
    const wordCount = plainText
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
    const readingTime = calculateReadingTime(wordCount);

    return {
      ...post,
      wordCount,
      readingTime,
      // Format dates
      publishedAtFormatted: new Date(post.publishedAt).toLocaleDateString(
        'en-US',
        {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }
      ),
      publishedAtISO: new Date(post.publishedAt).toISOString(),
    };
  });
}

// Main export function
async function exportBlogData() {
  try {
    // Fetch all data
    const { posts, authors, categories, settings } = await fetchBlogData();

    // Process all images
    const postImageHashes = await processPostImages(posts);
    const authorImageHashes = await processAuthorImages(authors);
    const settingsImageHashes = await processBlogSettingsImage(settings);

    // Merge all hashes
    const allHashes = {
      ...fileHashes,
      ...postImageHashes,
      ...authorImageHashes,
      ...settingsImageHashes,
    };

    // Save updated hashes
    writeFileSync(hashFilePath, JSON.stringify(allHashes, null, 2));
    console.log('\n✅ Saved file hashes\n');

    // Enhance posts with calculated fields
    const enhancedPosts = enhancePosts(posts);

    // Write JSON files
    console.log('💾 Writing JSON data files...\n');

    writeFileSync(
      join(buildDataDir, 'blog-posts.json'),
      JSON.stringify(enhancedPosts, null, 2)
    );
    console.log(`✅ Wrote blog-posts.json (${enhancedPosts.length} posts)`);

    writeFileSync(
      join(buildDataDir, 'blog-authors.json'),
      JSON.stringify(authors, null, 2)
    );
    console.log(`✅ Wrote blog-authors.json (${authors.length} authors)`);

    writeFileSync(
      join(buildDataDir, 'blog-categories.json'),
      JSON.stringify(categories, null, 2)
    );
    console.log(
      `✅ Wrote blog-categories.json (${categories.length} categories)`
    );

    writeFileSync(
      join(buildDataDir, 'blog-settings.json'),
      JSON.stringify(settings || {}, null, 2)
    );
    console.log('✅ Wrote blog-settings.json');

    // Generate blog statistics
    const stats = {
      totalPosts: enhancedPosts.length,
      totalAuthors: authors.length,
      totalCategories: categories.length,
      featuredPosts: enhancedPosts.filter((p) => p.featured).length,
      pillarPosts: enhancedPosts.filter((p) => p.pillarContent).length,
      avgWordCount: Math.round(
        enhancedPosts.reduce((sum, p) => sum + p.wordCount, 0) /
          enhancedPosts.length
      ),
      avgReadingTime: Math.round(
        enhancedPosts.reduce((sum, p) => sum + p.readingTime, 0) /
          enhancedPosts.length
      ),
      postsByCategory: categories.map((cat) => ({
        category: cat.title,
        count: enhancedPosts.filter((p) =>
          p.categories?.some((c) => c._id === cat._id)
        ).length,
      })),
      postsByAuthor: authors.map((author) => ({
        author: author.name,
        count: enhancedPosts.filter((p) => p.author?._id === author._id).length,
      })),
      lastUpdated: new Date().toISOString(),
    };

    writeFileSync(
      join(buildDataDir, 'blog-stats.json'),
      JSON.stringify(stats, null, 2)
    );
    console.log('✅ Wrote blog-stats.json');

    console.log('\n🎉 Blog export complete!\n');
    console.log('📊 Blog Statistics:');
    console.log(`   - Total Posts: ${stats.totalPosts}`);
    console.log(`   - Featured Posts: ${stats.featuredPosts}`);
    console.log(`   - Pillar Posts: ${stats.pillarPosts}`);
    console.log(`   - Total Authors: ${stats.totalAuthors}`);
    console.log(`   - Total Categories: ${stats.totalCategories}`);
    console.log(`   - Average Word Count: ${stats.avgWordCount}`);
    console.log(`   - Average Reading Time: ${stats.avgReadingTime} minutes\n`);
  } catch (error) {
    console.error('❌ Blog export failed:', error);
    process.exit(1);
  }
}

// Run the export
exportBlogData();

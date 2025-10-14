import {
  writeFileSync,
  readdirSync,
  existsSync,
  readFileSync,
  statSync,
  unlinkSync,
  renameSync,
} from 'fs';
import { join, extname } from 'path';
import { createClient } from '@sanity/client';
import 'dotenv/config';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
});

// Base configuration
const BASE_URL = 'https://ashtongray.com';
const CURRENT_DATE = new Date().toISOString().split('T')[0];

// URL priorities (0.0 to 1.0)
const PRIORITIES = {
  homepage: 1.0,
  main_pages: 0.9,
  blog_index: 0.9,
  blog_pillar_posts: 0.85,
  blog_featured_posts: 0.8,
  blog_posts: 0.7,
  blog_categories: 0.6,
  blog_authors: 0.5,
  properties_index: 0.8,
  individual_properties: 0.7,
  legal_pages: 0.3,
  static_pages: 0.5,
};

// Change frequencies
const CHANGE_FREQUENCIES = {
  homepage: 'weekly',
  main_pages: 'monthly',
  blog_index: 'weekly',
  blog_posts: 'monthly',
  blog_categories: 'weekly',
  blog_authors: 'monthly',
  properties_index: 'weekly',
  individual_properties: 'monthly',
  legal_pages: 'yearly',
  static_pages: 'monthly',
};

class SitemapGenerator {
  constructor() {
    this.urls = [];
    this.rootDir = process.cwd();
  }

  // Add URL to sitemap
  addUrl(loc, priority, changefreq, lastmod = CURRENT_DATE) {
    // Ensure URL starts with base URL
    if (!loc.startsWith('http')) {
      loc = `${BASE_URL}${loc.startsWith('/') ? '' : '/'}${loc}`;
    }

    // Ensure URL ends with / for directories
    if (!loc.endsWith('/') && !loc.includes('.') && !loc.includes('#')) {
      loc += '/';
    }

    this.urls.push({
      loc,
      lastmod,
      changefreq,
      priority: priority.toFixed(1),
    });
  }

  // Get properties from Sanity
  async getProperties() {
    try {
      console.log('📋 Fetching properties from Sanity for sitemap...');
      const query = `
        *[_type == "property" && !(_id in path("drafts.**"))] | order(name asc) {
          _id,
          name,
          slug,
          _updatedAt,
          availability
        }
      `;

      const properties = await client.fetch(query);
      console.log(`📊 Found ${properties.length} properties for sitemap`);
      return properties;
    } catch (error) {
      console.warn(
        '⚠️  Could not fetch properties from Sanity:',
        error.message
      );
      console.log('📁 Falling back to local properties.json...');
      return this.getPropertiesFromLocal();
    }
  }

  // Get blog data from JSON files
  async getBlogData() {
    try {
      console.log('📝 Loading blog data for sitemap...');
      const dataDir = join(this.rootDir, 'build', 'src', '_data');

      let posts = [];
      let authors = [];
      let categories = [];

      // Try to load blog posts
      const postsPath = join(dataDir, 'blog-posts.json');
      if (existsSync(postsPath)) {
        posts = JSON.parse(readFileSync(postsPath, 'utf8'));
      }

      // Try to load authors
      const authorsPath = join(dataDir, 'blog-authors.json');
      if (existsSync(authorsPath)) {
        authors = JSON.parse(readFileSync(authorsPath, 'utf8'));
      }

      // Try to load categories
      const categoriesPath = join(dataDir, 'blog-categories.json');
      if (existsSync(categoriesPath)) {
        categories = JSON.parse(readFileSync(categoriesPath, 'utf8'));
      }

      console.log(
        `📊 Found ${posts.length} posts, ${authors.length} authors, ${categories.length} categories`
      );
      return { posts, authors, categories };
    } catch (error) {
      console.warn('⚠️  Could not load blog data:', error.message);
      return { posts: [], authors: [], categories: [] };
    }
  }

  // Fallback: Get properties from local JSON
  getPropertiesFromLocal() {
    try {
      const propertiesPath = join(this.rootDir, 'properties.json');
      if (!existsSync(propertiesPath)) {
        console.warn('⚠️  properties.json not found');
        return [];
      }

      const data = JSON.parse(readFileSync(propertiesPath, 'utf8'));
      const properties = data.properties || [];
      console.log(`📊 Found ${properties.length} properties from local JSON`);
      return properties.map((prop) => ({
        _id: prop.id,
        name: prop.name,
        slug: { current: prop.id },
        _updatedAt: new Date().toISOString(),
        availability: prop.availability,
      }));
    } catch (error) {
      console.warn('⚠️  Could not read local properties:', error.message);
      return [];
    }
  }

  // Helper function to sanitize property ID
  sanitizePropertyId(slug, name) {
    const base = slug || name || '';
    return base
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  // Get file modification date
  getFileLastMod(filePath) {
    try {
      const stats = statSync(filePath);
      return stats.mtime.toISOString().split('T')[0];
    } catch (error) {
      return CURRENT_DATE;
    }
  }

  // Scan for static HTML files
  scanStaticPages() {
    console.log('🔍 Scanning for static pages...');

    const staticPages = [
      // Main pages
      {
        path: '',
        priority: PRIORITIES.homepage,
        changefreq: CHANGE_FREQUENCIES.homepage,
      },
      {
        path: 'team',
        priority: PRIORITIES.main_pages,
        changefreq: CHANGE_FREQUENCIES.main_pages,
      },

      // Legal pages
      {
        path: 'privacy-policy',
        priority: PRIORITIES.legal_pages,
        changefreq: CHANGE_FREQUENCIES.legal_pages,
      },
      {
        path: 'terms-of-use',
        priority: PRIORITIES.legal_pages,
        changefreq: CHANGE_FREQUENCIES.legal_pages,
      },

      // Properties listing page
      {
        path: 'properties',
        priority: PRIORITIES.properties_index,
        changefreq: CHANGE_FREQUENCIES.properties_index,
      },

      // Blog pages
      {
        path: 'blog',
        priority: PRIORITIES.blog_index,
        changefreq: CHANGE_FREQUENCIES.blog_index,
      },
    ];

    staticPages.forEach((page) => {
      const filePath =
        page.path === ''
          ? join(this.rootDir, 'index.html')
          : join(this.rootDir, page.path, 'index.html');

      const lastmod = existsSync(filePath)
        ? this.getFileLastMod(filePath)
        : CURRENT_DATE;

      this.addUrl(page.path, page.priority, page.changefreq, lastmod);
      console.log(`✓ Added: ${page.path || 'homepage'}`);
    });
  }

  // Scan for property pages
  async scanPropertyPages() {
    console.log('🏠 Scanning property pages...');

    const properties = await this.getProperties();

    for (const property of properties) {
      const slug = property.slug?.current || property._id;
      const propertyId = this.sanitizePropertyId(slug, property.name);

      if (!propertyId) continue;

      // Check if property directory exists
      const propertyDir = join(this.rootDir, 'properties', propertyId);
      const indexPath = join(propertyDir, 'index.html');

      if (existsSync(indexPath)) {
        const lastmod = property._updatedAt
          ? property._updatedAt.split('T')[0]
          : this.getFileLastMod(indexPath);

        // Adjust priority based on availability
        let priority = PRIORITIES.individual_properties;
        if (property.availability === 'Available') {
          priority = Math.min(0.9, priority + 0.1); // Boost available properties
        }

        this.addUrl(
          `properties/${propertyId}`,
          priority,
          CHANGE_FREQUENCIES.individual_properties,
          lastmod
        );
        console.log(`✓ Added property: ${property.name} (${propertyId})`);
      } else {
        console.log(`⚠️  Property directory not found: ${propertyId}`);
      }
    }
  }

  // Scan for blog pages
  async scanBlogPages() {
    console.log('📝 Scanning blog pages...');

    const { posts, authors, categories } = await this.getBlogData();

    // Add individual blog posts
    for (const post of posts) {
      if (!post.slug) continue;

      const lastmod = post._updatedAt
        ? post._updatedAt.split('T')[0]
        : post.publishedAt
          ? post.publishedAt.split('T')[0]
          : CURRENT_DATE;

      // Determine priority based on post attributes
      let priority = PRIORITIES.blog_posts;
      if (post.pillarContent) {
        priority = PRIORITIES.blog_pillar_posts;
      } else if (post.featured) {
        priority = PRIORITIES.blog_featured_posts;
      }

      this.addUrl(
        `blog/post/${post.slug}`,
        priority,
        CHANGE_FREQUENCIES.blog_posts,
        lastmod
      );
      console.log(`✓ Added blog post: ${post.title} (${post.slug})`);
    }

    // Add category pages
    for (const category of categories) {
      if (!category.slug) continue;

      this.addUrl(
        `blog/category/${category.slug}`,
        PRIORITIES.blog_categories,
        CHANGE_FREQUENCIES.blog_categories,
        CURRENT_DATE
      );
      console.log(
        `✓ Added blog category: ${category.title} (${category.slug})`
      );
    }

    // Add author pages
    for (const author of authors) {
      if (!author.slug) continue;

      this.addUrl(
        `blog/author/${author.slug}`,
        PRIORITIES.blog_authors,
        CHANGE_FREQUENCIES.blog_authors,
        CURRENT_DATE
      );
      console.log(`✓ Added blog author: ${author.name} (${author.slug})`);
    }
  }

  // Scan for additional discoverable pages
  scanAdditionalPages() {
    console.log('🔍 Scanning for additional pages...');

    // Check for admin panel
    const adminPath = join(this.rootDir, 'admin', 'index.html');
    if (existsSync(adminPath)) {
      this.addUrl('admin', 0.1, 'yearly', this.getFileLastMod(adminPath));
      console.log('✓ Added: admin');
    }

    // Check for other potential pages by scanning directories
    const potentialDirs = ['map', 'dev-server'].filter((dir) => {
      const dirPath = join(this.rootDir, dir);
      const indexPath = join(dirPath, 'index.html');
      return existsSync(indexPath);
    });

    potentialDirs.forEach((dir) => {
      const indexPath = join(this.rootDir, dir, 'index.html');
      this.addUrl(
        dir,
        PRIORITIES.static_pages,
        CHANGE_FREQUENCIES.static_pages,
        this.getFileLastMod(indexPath)
      );
      console.log(`✓ Added: ${dir}`);
    });
  }

  // Generate XML sitemap
  generateXMLSitemap() {
    console.log('📄 Generating XML sitemap...');

    // Sort URLs by priority (highest first) and then by URL
    this.urls.sort((a, b) => {
      if (b.priority !== a.priority) {
        return parseFloat(b.priority) - parseFloat(a.priority);
      }
      return a.loc.localeCompare(b.loc);
    });

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

    this.urls.forEach((url) => {
      xml += '  <url>\n';
      xml += `    <loc>${url.loc}</loc>\n`;
      xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
      xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
      xml += `    <priority>${url.priority}</priority>\n`;
      xml += '  </url>\n';
    });

    xml += '</urlset>';

    return xml;
  }

  // Generate robots.txt
  generateRobotsTxt() {
    console.log('🤖 Generating robots.txt...');

    const robots = `User-agent: *
Allow: /

# Sitemaps
Sitemap: ${BASE_URL}/sitemap.xml

# Block admin areas
Disallow: /admin/
Disallow: /_site/
Disallow: /cms/
Disallow: /build/
Disallow: /automation/
Disallow: /dev-server/
Disallow: /.git/
Disallow: /node_modules/

# Allow specific admin access for verification
Allow: /admin/index.html

# Crawl delay (be respectful)
Crawl-delay: 1

# Block specific file types
Disallow: *.pdf$
Disallow: *.docx$
Disallow: *.xlsx$
`;

    return robots;
  }

  // Generate JSON sitemap for developer tools and AI crawlers
  generateJSONSitemap() {
    console.log('📊 Generating JSON sitemap...');

    const jsonSitemap = {
      version: '1.0',
      generated: new Date().toISOString(),
      baseUrl: BASE_URL,
      totalUrls: this.urls.length,
      urls: this.urls.map((url) => ({
        ...url,
        type: this.classifyUrlType(url.loc),
      })),
    };

    return JSON.stringify(jsonSitemap, null, 2);
  }

  // Classify URL type for better organization
  classifyUrlType(url) {
    if (url === BASE_URL || url === `${BASE_URL}/`) return 'homepage';
    if (url.includes('/learn/post/')) return 'learn-post';
    if (url.includes('/learn/category/')) return 'learn-category';
    if (url.includes('/learn/author/')) return 'learn-author';
    if (url.includes('/learn')) return 'learn-index';
    if (url.includes('/properties/') && url.split('/').length > 4)
      return 'property';
    if (url.includes('/properties')) return 'properties-index';
    if (url.includes('/admin')) return 'admin';
    if (url.includes('/privacy-policy') || url.includes('/terms-of-use'))
      return 'legal';
    return 'page';
  }

  // Main generation method
  async generate() {
    console.log('🗺️  Starting sitemap generation...');
    console.log(`📍 Base URL: ${BASE_URL}`);

    try {
      // Scan all page types
      this.scanStaticPages();
      await this.scanPropertyPages();
      await this.scanBlogPages();
      this.scanAdditionalPages();

      // Generate files
      const xmlSitemap = this.generateXMLSitemap();
      const robotsTxt = this.generateRobotsTxt();
      const jsonSitemap = this.generateJSONSitemap();

      // Write files
      const sitemapPath = join(this.rootDir, 'sitemap.xml');
      const robotsPath = join(this.rootDir, 'robots.txt');
      const jsonSitemapPath = join(this.rootDir, 'sitemap.json');

      // Helper function to write file with error handling
      const writeFileWithFallback = (filePath, content, description) => {
        try {
          writeFileSync(filePath, content, 'utf8');
          return true;
        } catch (error) {
          console.warn(`⚠️  Failed to write ${description}:`, error.message);
          // Try writing to a temp file first
          try {
            const tempPath = filePath + '.tmp';
            writeFileSync(tempPath, content, 'utf8');

            // Remove existing file if it exists
            if (existsSync(filePath)) {
              try {
                unlinkSync(filePath);
              } catch (unlinkError) {
                console.warn(
                  `⚠️  Could not delete existing ${description}, attempting overwrite`
                );
              }
            }

            // Rename temp file to final location
            renameSync(tempPath, filePath);
            console.log(`✓ Generated ${description} (via temp file)`);
            return true;
          } catch (tempError) {
            console.error(
              `❌ Failed to write ${description} even with temp file:`,
              tempError.message
            );
            return false;
          }
        }
      };

      const sitemapSuccess = writeFileWithFallback(
        sitemapPath,
        xmlSitemap,
        'sitemap.xml'
      );
      const robotsSuccess = writeFileWithFallback(
        robotsPath,
        robotsTxt,
        'robots.txt'
      );
      const jsonSuccess = writeFileWithFallback(
        jsonSitemapPath,
        jsonSitemap,
        'sitemap.json'
      );

      console.log(`\n✅ Sitemap generation complete!`);
      console.log(`📊 Total URLs: ${this.urls.length}`);
      console.log(`📄 Files generated:`);
      console.log(`   • sitemap.xml (${this.urls.length} URLs)`);
      console.log(`   • robots.txt`);
      console.log(`   • sitemap.json (developer/AI friendly)`);

      // URL breakdown
      const breakdown = {};
      this.urls.forEach((url) => {
        const type = this.classifyUrlType(url.loc);
        breakdown[type] = (breakdown[type] || 0) + 1;
      });

      console.log(`\n📈 URL Breakdown:`);
      Object.entries(breakdown).forEach(([type, count]) => {
        console.log(`   • ${type}: ${count}`);
      });

      return true;
    } catch (error) {
      console.error('❌ Sitemap generation failed:', error);
      return false;
    }
  }
}

// Export for use in other scripts
export { SitemapGenerator };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const generator = new SitemapGenerator();
  const success = await generator.generate();
  process.exit(success ? 0 : 1);
}

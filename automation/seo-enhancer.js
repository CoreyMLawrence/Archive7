import {
  writeFileSync,
  readFileSync,
  existsSync,
  unlinkSync,
  renameSync,
} from 'fs';
import { join } from 'path';
import { createClient } from '@sanity/client';
import 'dotenv/config';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
});

class SEOEnhancer {
  constructor() {
    this.rootDir = process.cwd();
  }

  // Get properties for SEO enhancement
  async getProperties() {
    try {
      console.log('📋 Fetching properties for SEO enhancement...');
      const query = `
        *[_type == "property" && !(_id in path("drafts.**"))] | order(name asc) {
          _id,
          name,
          slug,
          address,
          description,
          size,
          availability,
          _updatedAt
        }
      `;

      const properties = await client.fetch(query);
      console.log(`📊 Found ${properties.length} properties for SEO`);
      return properties;
    } catch (error) {
      console.warn(
        '⚠️  Could not fetch properties from Sanity:',
        error.message
      );
      return this.getPropertiesFromLocal();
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
      return properties;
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

  // Generate hidden SEO content for properties index
  async generatePropertiesIndexSEO() {
    console.log('🔍 Generating SEO content for properties index...');

    const properties = await this.getProperties();
    if (properties.length === 0) {
      console.warn('⚠️  No properties found for SEO enhancement');
      return '';
    }

    // Create structured data for all properties
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Commercial Real Estate Properties',
      description:
        'Premium medical retail properties by Ashton Gray Development',
      numberOfItems: properties.length,
      itemListElement: properties.map((property, index) => {
        const slug = property.slug?.current || property._id || property.id;
        const propertyId = this.sanitizePropertyId(slug, property.name);

        return {
          '@type': 'RealEstateListing',
          position: index + 1,
          name: property.name,
          description: property.description
            ? property.description.replace(/\n/g, ' ').substring(0, 160)
            : `${property.name} - Commercial real estate property`,
          url: `https://ashtongray.com/properties/${propertyId}/`,
          address: property.address || '',
          floorSize: property.size || '',
          offers: {
            '@type': 'Offer',
            availability:
              property.availability === 'Available' ? 'InStock' : 'OutOfStock',
          },
        };
      }),
    };

    // Create hidden HTML content for search engines
    const hiddenContent = `
    <!-- SEO: Hidden property list for search engines -->
    <div style="display: none;" aria-hidden="true">
      <h2>Commercial Real Estate Properties</h2>
      <p>Explore our portfolio of ${properties.length} premium medical retail properties across multiple markets.</p>
      ${properties
        .map((property) => {
          const slug = property.slug?.current || property._id || property.id;
          const propertyId = this.sanitizePropertyId(slug, property.name);
          const description = property.description
            ? property.description.replace(/\n/g, ' ').substring(0, 150)
            : `${property.name} - Commercial real estate property available for lease.`;

          return `
      <article itemscope itemtype="https://schema.org/RealEstateListing">
        <h3 itemprop="name">${property.name}</h3>
        <span itemprop="address">${property.address || ''}</span>
        <span itemprop="floorSize">${property.size || ''}</span>
        <span itemprop="availability">${property.availability || 'Available'}</span>
        <p itemprop="description">${description}</p>
        <meta itemprop="url" content="https://ashtongray.com/properties/${propertyId}/" />
        <a href="/properties/${propertyId}/">View ${property.name}</a>
      </article>`;
        })
        .join('')}
    </div>

    <!-- Enhanced Structured Data -->
    <script type="application/ld+json">
    ${JSON.stringify(structuredData, null, 2)}
    </script>`;

    return hiddenContent;
  }

  // Enhance properties index page
  async enhancePropertiesIndex() {
    const indexPath = join(this.rootDir, 'properties', 'index.html');

    if (!existsSync(indexPath)) {
      console.warn('⚠️  Properties index.html not found');
      return false;
    }

    try {
      let content = readFileSync(indexPath, 'utf8');

      // Check if SEO content already exists
      if (content.includes('<!-- SEO: Hidden property list')) {
        console.log('ℹ️  SEO content already exists, updating...');
        // Remove existing SEO content
        content = content.replace(
          /<!-- SEO: Hidden property list[\s\S]*?<\/script>/,
          ''
        );
      }

      // Generate new SEO content
      const seoContent = await this.generatePropertiesIndexSEO();

      if (!seoContent) {
        console.warn('⚠️  No SEO content generated');
        return false;
      }

      // Insert SEO content before the closing </main> tag
      const insertionPoint = content.indexOf('</main>');
      if (insertionPoint === -1) {
        console.warn('⚠️  Could not find </main> tag for SEO insertion');
        return false;
      }

      const enhancedContent =
        content.slice(0, insertionPoint) +
        seoContent +
        '\n    ' +
        content.slice(insertionPoint);

      try {
        writeFileSync(indexPath, enhancedContent, 'utf8');
        console.log('✅ Properties index enhanced with SEO content');
        return true;
      } catch (error) {
        console.warn(
          `⚠️  Failed to write properties/index.html:`,
          error.message
        );
        // Try writing to a temp file first
        try {
          const tempPath = indexPath + '.tmp';
          writeFileSync(tempPath, enhancedContent, 'utf8');

          // Remove existing file if it exists
          if (existsSync(indexPath)) {
            try {
              unlinkSync(indexPath);
            } catch (unlinkError) {
              console.warn(
                `⚠️  Could not delete existing properties/index.html, attempting overwrite`
              );
            }
          }

          // Rename temp file to final location
          renameSync(tempPath, indexPath);
          console.log(
            `✅ Properties index enhanced with SEO content (via temp file)`
          );
          return true;
        } catch (tempError) {
          console.error(
            `❌ Failed to write properties/index.html even with temp file:`,
            tempError.message
          );
          return false;
        }
      }
    } catch (error) {
      console.error('❌ Error enhancing properties index:', error);
      return false;
    }
  }

  // Main enhancement method
  async enhance() {
    console.log('🚀 Starting SEO enhancement...');

    try {
      await this.enhancePropertiesIndex();
      console.log('✅ SEO enhancement complete!');
      return true;
    } catch (error) {
      console.error('❌ SEO enhancement failed:', error);
      return false;
    }
  }
}

// Export for use in other scripts
export { SEOEnhancer };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const enhancer = new SEOEnhancer();
  const success = await enhancer.enhance();
  process.exit(success ? 0 : 1);
}

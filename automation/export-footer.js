// export-footer.js
// Fetches footer content from Sanity CMS and exports it as JSON data for Eleventy, just like the header logic.

import fs from 'fs';
import path from 'path';
import { createClient } from '@sanity/client';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2023-01-01'
});

async function exportFooterData() {
  try {
    console.log('🔍 Fetching footer data from Sanity...');
    
    const query = `*[_type == "footer"][0]{
      footerLogo{
        asset->{
          url
        }
      },
      tagline,
      quickLinks[]{
        label,
        url
      },
      services[]{
        label,
        url
      },
      locations[]{
        address
      },
      phone,
      socialLinks[]{
        platform,
        icon,
        url,
        ariaLabel
      }
    }`;
    
    const footerData = await client.fetch(query);
    
    if (footerData) {
      // Transform the data to match the expected structure
      const transformedData = {
        logo: {
          image: {
            url: footerData.footerLogo?.asset?.url || '/customer-logos/AG_SiteLogo.svg'
          },
          alt: 'Ashton Gray Logo'
        },
        tagline: footerData.tagline || 'The #1 fastest growing medtail developer in the United States.',
        quickLinks: footerData.quickLinks || [
          { label: 'Our Approach', url: '/approach' },
          { label: 'Services', url: '/services' },
          { label: 'Properties', url: '/properties' },
          { label: 'Our Partners', url: '/partners' },
          { label: 'Contact Us', url: '/contact' }
        ],
        services: footerData.services || [
          { label: 'Leasing', url: '/services/leasing' },
          { label: 'Development', url: '/services/development' },
          { label: 'Construction', url: '/services/construction' },
          { label: 'Site Selection', url: '/services/site-selection' },
          { label: 'Asset Management', url: '/services/asset-management' }
        ],
        locations: footerData.locations || [
          { address: '600 N. Robinson Ave, Suite 1000\nOklahoma City, OK 73102' },
          { address: '3102 Maple Ave, Suite 260\nDallas, TX 75201' }
        ],
        phone: footerData.phone || '(405) 300-4003',
        socialLinks: footerData.socialLinks || [
          { 
            platform: 'Facebook',
            icon: 'fab fa-facebook-f',
            url: 'https://www.facebook.com/Ashton-Gray-429080484298518/',
            ariaLabel: 'Facebook'
          },
          { 
            platform: 'LinkedIn',
            icon: 'fab fa-linkedin-in',
            url: 'https://www.linkedin.com/company/ashton-gray/',
            ariaLabel: 'LinkedIn'
          },
          { 
            platform: 'Instagram',
            icon: 'fab fa-instagram',
            url: 'https://www.instagram.com/ashtongray_ok/',
            ariaLabel: 'Instagram'
          },
          { 
            platform: 'YouTube',
            icon: 'fab fa-youtube',
            url: 'https://www.youtube.com/channel/UCNumqX4QmpkaXIZd_ckT9Cw',
            ariaLabel: 'YouTube'
          }
        ]
      };
      
      // Use the correct path from automation directory to build directory
      const outputPath = path.join(__dirname, '../build/src/_data/footer.json');
      
      // Ensure the directory exists
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      fs.writeFileSync(outputPath, JSON.stringify(transformedData, null, 2));
      
      console.log('✅ Footer data exported to footer.json');
      console.log(`🔗 Quick links: ${transformedData.quickLinks.length}`);
      console.log(`🏢 Services: ${transformedData.services.length}`);
      console.log(`📍 Locations: ${transformedData.locations.length}`);
      
    } else {
      console.log('⚠️  No footer data found in Sanity');
    }
    
  } catch (error) {
    console.error('❌ Error exporting footer data:', error);
    process.exit(1);
  }
}

exportFooterData();

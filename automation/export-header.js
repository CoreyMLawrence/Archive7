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

async function exportHeaderData() {
  try {
    console.log('🔍 Fetching header settings from Sanity...');
    
    const query = `*[_type == "headerSettings"][0]{
      desktopHeader{
        logo{
          image{
            asset->{
              url
            }
          },
          alt,
          link
        },
        navigationLinks[]{
          text,
          href,
          hasDropdown,
          dropdownItems[]{
            text,
            href,
            description
          }
        },
        ctaButton{
          text,
          href
        }
      },
      mobileMenu{
        logo{
          image{
            asset->{
              url
            }
          },
          alt
        },
        menuIcon{
          image{
            asset->{
              url
            }
          },
          alt
        },
        ctaButton{
          text,
          href
        },
        navigationLinks[]{
          text,
          href,
          hasDropdown,
          dropdownItems[]{
            text,
            href,
            description
          }
        }
      }
    }`;
    
    const headerSettings = await client.fetch(query);
    
    if (headerSettings) {
      // Transform the data to match the expected structure
      const transformedData = {
        desktop: {
          logo: {
            image: {
              url: headerSettings.desktopHeader?.logo?.image?.asset?.url || 'sanity-images/site-logo.webp'
            },
            alt: headerSettings.desktopHeader?.logo?.alt || 'Ashton Gray Logo - Medical Retail Development',
            link: headerSettings.desktopHeader?.logo?.link || './'
          },
          navigation: (headerSettings.desktopHeader?.navigationLinks || [
            {text: 'OUR APPROACH', href: '#solution', hasDropdown: false},
            {text: 'OUR PARTNERS', href: '#partners', hasDropdown: false},
            {text: 'SERVICES', href: '#services', hasDropdown: false},
            {
              text: 'PROPERTIES', 
              hasDropdown: true,
              dropdownItems: [
                {text: 'Map', href: '/#properties', description: 'Interactive property map'},
                {text: 'All Properties', href: '/properties', description: 'Complete property listings'}
              ]
            }
          ]).map(item => ({
            text: item.text,
            href: item.href || null,
            hasDropdown: Boolean(item.hasDropdown),
            dropdownItems: item.hasDropdown && item.dropdownItems ? item.dropdownItems : null
          })),
          ctaButton: headerSettings.desktopHeader?.ctaButton || {
            text: 'CONTACT US',
            href: '#contact'
          }
        },
        mobile: {
          logo: {
            image: {
              url: headerSettings.mobileMenu?.logo?.image?.asset?.url || 'sanity-images/site-logo.webp'
            },
            alt: headerSettings.mobileMenu?.logo?.alt || 'Ashton Gray Logo - Medical Retail Development'
          },
          menuIcon: {
            image: {
              url: headerSettings.mobileMenu?.menuIcon?.image?.asset?.url || 'images/icons/down.svg'
            },
            alt: headerSettings.mobileMenu?.menuIcon?.alt || 'Menu Icon'
          },
          ctaButton: headerSettings.mobileMenu?.ctaButton || {
            text: 'CONTACT',
            href: '#contact'
          },
          navigation: (headerSettings.mobileMenu?.navigationLinks || [
            {text: 'HOME', href: './', hasDropdown: false},
            {text: 'OUR APPROACH', href: '#solution', hasDropdown: false},
            {text: 'OUR PARTNERS', href: '#partners', hasDropdown: false},
            {text: 'SERVICES', href: '#services', hasDropdown: false},
            {
              text: 'PROPERTIES', 
              hasDropdown: true,
              dropdownItems: [
                {text: 'Map', href: '/#properties', description: 'Interactive property map'},
                {text: 'All Properties', href: '/properties', description: 'Complete property listings'}
              ]
            },
            {text: 'CONTACT US', href: '#contact', hasDropdown: false}
          ]).map(item => ({
            text: item.text,
            href: item.href || null,
            hasDropdown: Boolean(item.hasDropdown),
            dropdownItems: item.hasDropdown && item.dropdownItems ? item.dropdownItems : null
          }))
        }
      };
      
      // Use the correct path from automation directory to build directory
      const outputPath = path.join(__dirname, '../build/src/_data/header-backup.json');
      
      // Ensure the directory exists
      const outputDir = path.dirname(outputPath);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      fs.writeFileSync(outputPath, JSON.stringify(transformedData, null, 2));
      
      console.log('✅ Header settings exported to header-backup.json');
      console.log(`📝 Desktop nav items: ${transformedData.desktop.navigation.length}`);
      console.log(`📱 Mobile nav items: ${transformedData.mobile.navigation.length}`);
      
    } else {
      console.log('⚠️  No header settings found in Sanity');
    }
    
  } catch (error) {
    console.error('❌ Error exporting header data:', error);
    process.exit(1);
  }
}

exportHeaderData();

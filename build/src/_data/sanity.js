const fs = require('fs');
const path = require('path');

// Generate timestamp in YYYYMMDDHHMMSS format
function generateTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

module.exports = function () {
  console.log('🚀 SANITY DATA FUNCTION CALLED!');

  try {
    const backupPath = path.join(
      process.cwd(),
      'src',
      '_data',
      'homepage-backup.json'
    );
    const headerPath = path.join(
      process.cwd(),
      'src',
      '_data',
      'header-backup.json'
    );
    console.log('🔍 Looking for:', backupPath);
    console.log('🔍 Looking for header:', headerPath);

    let homepage = {};
    let headerSettings = {};

    // Load homepage data
    if (fs.existsSync(backupPath)) {
      const data = fs.readFileSync(backupPath, 'utf-8');
      homepage = JSON.parse(data);
      console.log('✅ SUCCESS: Found and loaded homepage JSON data');
    } else {
      console.log('❌ Homepage JSON file not found');
    }

    // Load header data
    if (fs.existsSync(headerPath)) {
      const headerData = fs.readFileSync(headerPath, 'utf-8');
      headerSettings = JSON.parse(headerData);
      console.log('✅ SUCCESS: Found and loaded header JSON data');
    } else {
      console.log('❌ Header JSON file not found - using defaults');
      // Provide default header settings
      headerSettings = {
        desktop: {
          logo: {
            image: {
              url: 'sanity-images/site-logo.webp',
            },
            link: './',
            alt: 'Ashton Gray Logo - Medical Retail Development',
          },
          navigation: [
            { text: 'OUR APPROACH', href: '#solution' },
            { text: 'OUR PARTNERS', href: '#partners' },
            { text: 'SERVICES', href: '#services' },
            { text: 'PROPERTIES', href: '#properties' },
          ],
          ctaButton: {
            text: 'CONTACT US',
            href: '#contact',
          },
        },
        mobile: {
          logo: {
            image: {
              url: 'sanity-images/site-logo.webp',
            },
            alt: 'Ashton Gray Logo - Medical Retail Development',
          },
          menuIcon: {
            image: {
              url: '/images/icons/down.svg',
            },
            alt: 'Menu Icon',
          },
          ctaButton: {
            text: 'CONTACT',
            href: '#contact',
          },
          navigation: [
            { text: 'HOME', href: './' },
            { text: 'OUR APPROACH', href: '#solution' },
            { text: 'OUR PARTNERS', href: '#partners' },
            { text: 'SERVICES', href: '#services' },
            { text: 'PROPERTIES', href: '#properties' },
            { text: 'CONTACT US', href: '#contact' },
          ],
        },
      };
    }

    // Add build timestamp for cache busting
    const buildTimestamp = generateTimestamp();
    homepage.buildTimestamp = buildTimestamp;
    homepage.headerSettings = headerSettings;

    console.log('📊 Hero line1:', homepage.hero?.heading?.line1);
    console.log('🕒 Build timestamp:', homepage.buildTimestamp);

    return homepage;
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }

  console.log('🔄 Using fallback data');

  return {
    title: 'FALLBACK TITLE - DATA NOT LOADING',
    buildTimestamp: generateTimestamp(),
    headerSettings: {
      desktop: {
        logo: {
          image: {
            url: 'sanity-images/site-logo.webp',
          },
          link: './',
          alt: 'Ashton Gray Logo - Medical Retail Development',
        },
        navigation: [
          { text: 'OUR APPROACH', href: '#solution' },
          { text: 'OUR PARTNERS', href: '#partners' },
          { text: 'SERVICES', href: '#services' },
          { text: 'PROPERTIES', href: '#properties' },
        ],
        ctaButton: {
          text: 'CONTACT US',
          href: '#contact',
        },
      },
      mobile: {
        logo: {
          image: {
            url: 'sanity-images/site-logo.webp',
          },
          alt: 'Ashton Gray Logo - Medical Retail Development',
        },
        menuIcon: {
          image: {
            url: '/images/icons/down.svg',
          },
          alt: 'Menu Icon',
        },
        ctaButton: {
          text: 'CONTACT',
          href: '#contact',
        },
        navigation: [
          { text: 'HOME', href: './' },
          { text: 'OUR APPROACH', href: '#solution' },
          { text: 'OUR PARTNERS', href: '#partners' },
          { text: 'SERVICES', href: '#services' },
          { text: 'PROPERTIES', href: '#properties' },
          { text: 'CONTACT US', href: '#contact' },
        ],
      },
    },
    hero: {
      heading: {
        line1: 'FALLBACK',
        line2: 'DATA',
        line3: 'NOT',
        line4: 'LOADING',
      },
    },
  };
};

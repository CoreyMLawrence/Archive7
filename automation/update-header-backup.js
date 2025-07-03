// Test script to update header-backup.json with dropdown structure
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputPath = path.join(__dirname, '../build/src/_data/header-backup.json');

// Create the new structure with dropdowns
const transformedData = {
  desktop: {
    logo: {
      image: {
        url: "https://cdn.sanity.io/images/yc5n5fy1/production/fe331b454323f847e1cb2e59efe31f7a05a748fa-3156x300.webp"
      },
      alt: "Ashton Gray Logo - Medical Retail Development",
      link: "/"
    },
    navigation: [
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
    ],
    ctaButton: {
      text: 'CONTACT US',
      href: '#contact'
    }
  },
  mobile: {
    logo: {
      image: {
        url: "https://cdn.sanity.io/images/yc5n5fy1/production/fe331b454323f847e1cb2e59efe31f7a05a748fa-3156x300.webp"
      },
      alt: "Ashton Gray Logo - Medical Retail Development"
    },
    menuIcon: {
      image: {
        url: "https://cdn.sanity.io/images/yc5n5fy1/production/efbed969418d1191673a3e4153c078465dee29fe-24x24.svg"
      },
      alt: "Menu Toggle"
    },
    ctaButton: {
      text: 'CONTACT',
      href: '#contact'
    },
    navigation: [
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
    ]
  }
};

// Write the updated data
fs.writeFileSync(outputPath, JSON.stringify(transformedData, null, 2));

console.log('✅ Header backup updated with dropdown structure');
console.log(`📝 Desktop nav items: ${transformedData.desktop.navigation.length}`);
console.log(`📱 Mobile nav items: ${transformedData.mobile.navigation.length}`);
console.log('🎯 Properties dropdown with 2 items configured');

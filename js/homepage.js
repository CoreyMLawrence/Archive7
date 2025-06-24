// Homepage image and content data
export const homepageData = {
  // Site metadata
  title: "Ashton Gray | Medical Retail Development Reimagined",
  metaDescription: "Ashton Gray - Medical Retail Development Reimagined. We build and own premier medical spaces so healthcare providers can focus on patients, not property.",
  
  // Branding assets (order: 1-3)
  favicon: "images/favicon.png",
  logoUrl: "images/AG-Horizontal-Logo-White.webp",
  
  // Mobile menu icons (order: 4)
  mobileMenu: {
    iconDown: "images/icons/down.svg"
  },
  
  // Hero section (order: 5-8)
  hero: {
    backgroundImageUrl: null, // Set to image URL to override video
    video: {
      mobile: "videos/hero_mobile.mp4",
      tablet: "videos/hero_tablet.mp4", 
      desktop: "videos/hero_desktop.mp4",
      poster: "videos/first_frame.webp"
    },
    heading: {
      line1: "BUILT FOR",
      line2: "GROWTH", 
      line3: "DESIGNED",
      line4: "FOR IMPACT"
    },
    subheading: "As the fastest growing medically-anchored developer and investment manager in the U.S. we merge retail convenience with medical necessity."
  },
  
  // Services section images (order: 9-15)
  services: {
    leasing: {
      image: "images/service-leasing.webp",
      alt: "Aerial view of a completed medical retail property with visible tenants"
    },
    development: {
      mainImage: "images/service-development-small2.webp",
      smallImage1: "images/service-development-small.webp", 
      smallImage2: "images/service-development-large.webp",
      alt: {
        main: "Modern dental office building developed by Ashton Gray",
        small1: "Exterior view of recently completed dental facility",
        small2: "Medical office building development project"
      }
    },
    construction: {
      image: "images/ground-breaking.webp",
      alt: "Ground breaking ceremony for new medical development project"
    },
    siteSelection: {
      video: "videos/site-selection.mp4",
      alt: "Site selection process video showing location analysis"
    }
  }
};

// Make data globally available
window.homepageData = homepageData;

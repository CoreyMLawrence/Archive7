// Schema type definitions
import homepage from './homepage.js';
import property from './property.js';
import headerSettings from './headerSettings.js';
import footer from './footer.js';
import broker from './broker.js';
import trackingScript from './trackingScript.js';
// Blog schemas
import post from './post.js';
import author from './author.js';
import category from './category.js';
import blogSettings from './blogSettings.js';

export const schemaTypes = [
  // Homepage content
  homepage,
  // Property listings
  property,
  // Brokers
  broker,
  // Header and navigation
  headerSettings,
  // Footer
  footer,
  // Tracking scripts
  trackingScript,
  // Blog
  post,
  author,
  category,
  blogSettings,
];

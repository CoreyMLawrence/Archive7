import { createClient } from '@sanity/client';
import { writeFileSync } from 'fs';
import { join } from 'path';
import 'dotenv/config';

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

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
});

async function exportPropertiesJson() {
  try {
    const query = `*[_type == "property" && pinOnly != true] | order(name asc) {
      _id,
      name,
      slug,
      address,
      coordinates { lat, lng },
      lot_size,
      availability,
      year_built,
      size,
      available_space,
      co_tenants,
      description
    }`;
    const properties = await client.fetch(query);
    const uniqueProperties = new Map();
    properties.forEach((p) => {
      const id = sanitizePropertyId(p.slug?.current, p.name);

      // Skip properties with empty description
      if (!p.description || p.description.trim() === '') {
        console.warn(`⚠️  Property ${p.name} has empty description, skipping`);
        return;
      }

      if (!uniqueProperties.has(id)) {
        uniqueProperties.set(id, {
          id,
          name: p.name,
          address: p.address,
          lat: p.coordinates?.lat || '',
          lng: p.coordinates?.lng || '',
          lot_size: p.lot_size || null,
          availability: p.availability || '',
          year_built: p.year_built || null,
          size: p.size || '',
          available_space: p.available_space || '',
          co_tenants: p.co_tenants || '',
          description: p.description || '',
        });
      }
    });
    const processed = {
      properties: Array.from(uniqueProperties.values()),
    };
    const outPath = join(process.cwd(), 'properties.json');
    writeFileSync(outPath, JSON.stringify(processed, null, 2));
    console.log('✅ properties.json exported from CMS.');
  } catch (err) {
    console.error('❌ Failed to export properties.json:', err);
    process.exit(1);
  }
}

async function exportPinOnlyPropertiesJson() {
  try {
    const query = `*[_type == "property" && pinOnly == true] | order(name asc) {
      _id,
      name,
      slug,
      address,
      coordinates { lat, lng },
      availability
    }`;
    const pinProps = await client.fetch(query);
    const uniquePins = new Map();
    pinProps.forEach((p) => {
      const id = sanitizePropertyId(p.slug?.current, p.name);
      if (!uniquePins.has(id)) {
        uniquePins.set(id, {
          id,
          name: p.name,
          address: p.address || '',
          lat: p.coordinates?.lat || '',
          lng: p.coordinates?.lng || '',
          availability: p.availability || 'Available',
        });
      }
    });

    const outPath = join(process.cwd(), 'pin-only-properties.json');
    writeFileSync(
      outPath,
      JSON.stringify({ properties: Array.from(uniquePins.values()) }, null, 2)
    );
    console.log('✅ pin-only-properties.json exported from CMS.');
  } catch (err) {
    console.error('❌ Failed to export pin-only-properties.json:', err);
    // Do not exit(1) to avoid affecting build; this is not part of default build flow
  }
}

exportPropertiesJson();

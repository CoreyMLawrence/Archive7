import { createClient } from '@sanity/client';
import { writeFileSync } from 'fs';
import { join } from 'path';
import 'dotenv/config';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: true,
  apiVersion: '2024-01-01',
});

function sanitizeId(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function cleanNumberString(value) {
  // Replace unicode minus and dashes with ASCII '-'
  return (
    String(value || '')
      .trim()
      .replace(/[\u2212\u2013\u2014]/g, '-')
      // Remove any characters except digits, dot, minus
      .replace(/[^0-9.\-]/g, '')
  );
}

async function exportPinOnly() {
  try {
    const query = `*[_type == "property" && pinOnly == true] | order(name asc) {
      _id,
      name,
      slug,
      address,
      coordinates { lat, lng },
      availability
    }`;

    const items = await client.fetch(query);
    const pins = (items || []).map((p) => ({
      id: sanitizeId(p.slug?.current || p._id || p.name),
      name: p.name || '',
      address: p.address || '',
      lat: cleanNumberString(p.coordinates?.lat || ''),
      lng: cleanNumberString(p.coordinates?.lng || ''),
      availability: p.availability || '',
    }));

    const outPath = join(process.cwd(), 'pin-only-properties.json');
    writeFileSync(outPath, JSON.stringify({ properties: pins }, null, 2));
    console.log(`✅ Wrote pin-only-properties.json with ${pins.length} pins`);
  } catch (err) {
    console.error('❌ Failed exporting pin-only properties:', err);
    process.exit(1);
  }
}

exportPinOnly();

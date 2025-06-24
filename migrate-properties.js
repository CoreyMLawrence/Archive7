import { createClient } from '@sanity/client';
import { readFileSync } from 'fs';
import 'dotenv/config';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  token: process.env.SANITY_TOKEN,
});

async function migrateProperties() {
  console.log('🔄 Migrating properties from properties.json to Sanity...');
  
  try {
    // Read the current properties.json file
    const propertiesData = JSON.parse(readFileSync('./properties.json', 'utf8'));
    console.log(`📊 Found ${propertiesData.properties.length} properties to migrate`);

    // Create property documents in Sanity
    const migrations = propertiesData.properties.map(property => ({
      _type: 'property',
      _id: `property-${property.id}`, // Use property ID as document ID
      id: property.id,
      name: property.name,
      address: property.address,
      coordinates: {
        lat: property.lat,
        lng: property.lng
      },
      type: property.type,
      lot_size: property.lot_size,
      availability: property.availability,
      year_built: property.year_built,
      size: property.size,
      available_space: property.available_space,
      co_tenants: property.co_tenants || "",
      description: property.description || ""
    }));

    console.log('🚀 Starting migration...');
    
    // Create or replace documents
    const transaction = client.transaction();
    migrations.forEach(property => {
      transaction.createOrReplace(property);
    });

    const result = await transaction.commit();
    
    console.log('✅ Migration completed successfully!');
    console.log(`📊 Migrated ${result.results.length} properties`);
    console.log('💡 You can now manage properties in Sanity CMS at http://localhost:3333');
    console.log('💡 Run "npm run build" to export properties back to properties.json');

  } catch (error) {
    console.error('❌ Migration failed:');
    console.error('   Message:', error.message);
    if (error.statusCode === 401) {
      console.error('💡 Make sure SANITY_TOKEN environment variable is set with write permissions');
    }
    process.exit(1);
  }
}

// Run migration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateProperties();
}

export default migrateProperties;

import { createClient } from '@sanity/client';
import { readFileSync } from 'fs';
import { join } from 'path';
import 'dotenv/config';

// Create Sanity client
const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || 'yc5n5fy1',
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  token: process.env.SANITY_TOKEN, // Required for write operations
});

async function importProperties() {
  console.log('🚀 Starting property import to Sanity...');
  console.log('🔑 Project ID:', process.env.SANITY_PROJECT_ID || 'yc5n5fy1');
  console.log('🗄️ Dataset:', process.env.SANITY_DATASET || 'production');
  console.log('🔒 Token available:', !!process.env.SANITY_TOKEN);

  if (!process.env.SANITY_TOKEN) {
    console.error('❌ Error: SANITY_TOKEN environment variable is required for import operations');
    console.error('💡 Please add your Sanity write token to your .env file');
    process.exit(1);
  }

  try {
    // Read the properties.json file
    const propertiesPath = join(process.cwd(), 'properties.json');
    console.log('📁 Reading properties from:', propertiesPath);
    
    const propertiesData = JSON.parse(readFileSync(propertiesPath, 'utf8'));
    const properties = propertiesData.properties;
    
    console.log(`📊 Found ${properties.length} properties to import`);

    // Check if any properties already exist
    const existingProperties = await client.fetch('*[_type == "property" && !(_id in path("drafts.**"))]');
    console.log(`📥 Found ${existingProperties.length} existing properties in Sanity`);

    if (existingProperties.length > 0) {
      console.log('⚠️  Warning: Properties already exist in Sanity');
      console.log('💡 This script will skip properties with duplicate IDs');
      console.log('🔄 To force re-import, delete existing properties in Sanity first');
    }

    // Get list of existing property IDs
    const existingIds = new Set(existingProperties.map(p => p.id));

    // Transform and import properties
    let importedCount = 0;
    let skippedCount = 0;
    const importPromises = [];

    for (const property of properties) {
      if (existingIds.has(property.id)) {
        console.log(`⏭️  Skipping existing property: ${property.name} (${property.id})`);
        skippedCount++;
        continue;
      }

      // Transform property to Sanity document format
      const sanityProperty = {
        _type: 'property',
        _id: property.id, // Use the property ID as the document ID
        id: property.id,
        name: property.name,
        address: property.address,
        coordinates: {
          lat: property.lat,
          lng: property.lng,
        },
        type: property.type,
        lot_size: property.lot_size,
        availability: property.availability,
        year_built: property.year_built,
        size: property.size,
        available_space: property.available_space,
        co_tenants: property.co_tenants || '',
        description: property.description || '',
      };

      // Create the property document
      const importPromise = client.create(sanityProperty).then(() => {
        console.log(`✅ Imported: ${property.name} (${property.id})`);
        importedCount++;
      }).catch((error) => {
        console.error(`❌ Failed to import ${property.name} (${property.id}):`, error.message);
      });

      importPromises.push(importPromise);
    }

    // Wait for all imports to complete
    console.log('⏳ Importing properties...');
    await Promise.all(importPromises);

    console.log('\n🎉 Import complete!');
    console.log(`📊 Summary:`);
    console.log(`   Properties imported: ${importedCount}`);
    console.log(`   Properties skipped: ${skippedCount}`);
    console.log(`   Total properties: ${properties.length}`);

    if (importedCount > 0) {
      console.log('\n✅ Properties successfully imported to Sanity CMS');
      console.log('🔗 You can now view and edit them at: http://localhost:3333/');
      console.log('🔧 Next steps:');
      console.log('   1. Review the imported properties in Sanity Studio');
      console.log('   2. Run "npm run build" to generate updated properties.json');
      console.log('   3. The properties.json will now be sourced from Sanity CMS');
    }

  } catch (error) {
    console.error('❌ Error during import:');
    console.error('   Message:', error.message);
    console.error('   Stack:', error.stack);
    console.error('\n💡 Common issues:');
    console.error('   - Invalid or missing SANITY_TOKEN');
    console.error('   - Network connectivity issues');
    console.error('   - Malformed properties.json file');
    console.error('   - Sanity API rate limits');
    process.exit(1);
  }
}

// Run the import
importProperties();

export default importProperties;

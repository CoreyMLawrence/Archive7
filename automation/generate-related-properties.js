import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { RelatedProperties } from '../properties/js/related-properties.js';

/**
 * Generate related properties data for all properties
 * This script runs during the build process to pre-calculate related properties
 */
async function generateRelatedProperties() {
  console.log('🔗 Generating related properties data...');

  try {
    // Load properties data
    const propertiesJsonPath = join(process.cwd(), 'properties.json');

    if (!existsSync(propertiesJsonPath)) {
      console.warn(
        '⚠️  properties.json not found, skipping related properties generation'
      );
      return;
    }

    const propertiesData = JSON.parse(
      readFileSync(propertiesJsonPath, 'utf-8')
    );
    const allProperties = propertiesData.properties || [];

    if (allProperties.length === 0) {
      console.warn('⚠️  No properties found in properties.json');
      return;
    }

    console.log(
      `📊 Processing ${allProperties.length} properties for related properties...`
    );

    // Initialize RelatedProperties class
    const relatedPropertiesFinder = new RelatedProperties();

    // Generate related properties data
    const relatedPropertiesData =
      relatedPropertiesFinder.generateRelatedPropertiesData(allProperties);

    // Save related properties data to a JSON file
    const relatedPropertiesPath = join(
      process.cwd(),
      'related-properties.json'
    );
    writeFileSync(
      relatedPropertiesPath,
      JSON.stringify(relatedPropertiesData, null, 2)
    );

    // Generate summary statistics
    const propertiesWithRelated = Object.keys(relatedPropertiesData).length;
    const totalRelatedProperties = Object.values(relatedPropertiesData).reduce(
      (sum, related) => sum + related.length,
      0
    );
    const avgRelatedPerProperty =
      propertiesWithRelated > 0
        ? (totalRelatedProperties / propertiesWithRelated).toFixed(1)
        : 0;

    console.log('✅ Related properties generation complete!');
    console.log(`📊 Summary:`);
    console.log(
      `   Properties with related properties: ${propertiesWithRelated}/${allProperties.length}`
    );
    console.log(`   Total related properties found: ${totalRelatedProperties}`);
    console.log(
      `   Average related properties per property: ${avgRelatedPerProperty}`
    );
    console.log(`📁 Saved to: ${relatedPropertiesPath}`);

    // Log some examples
    const examples = Object.entries(relatedPropertiesData).slice(0, 3);
    if (examples.length > 0) {
      console.log('\n📋 Examples:');
      examples.forEach(([propertyId, related]) => {
        const property = allProperties.find((p) => p.id === propertyId);
        console.log(
          `   ${property?.name || propertyId}: ${related.length} related properties`
        );
        related.slice(0, 2).forEach((rel) => {
          console.log(`     - ${rel.name} (${rel.formattedDistance})`);
        });
      });
    }
  } catch (error) {
    console.error('❌ Error generating related properties:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  generateRelatedProperties().catch((error) => {
    console.error('❌ Related properties generation failed:', error);
    process.exit(1);
  });
}

export { generateRelatedProperties };

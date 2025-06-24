import {createClient} from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import {writeFileSync} from 'fs'
import {join} from 'path'

const client = createClient({
  projectId: 'yc5n5fy1',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-01-01'
})

const builder = imageUrlBuilder(client)

function urlFor(source) {
  return builder.image(source)
}

function processImageField(imageField) {
  if (!imageField || !imageField.asset) {
    return null
  }
  
  try {
    return {
      url: urlFor(imageField).url(),
      alt: imageField.alt || ''
    }
  } catch (error) {
    console.warn('⚠️  Failed to generate URL for image:', error.message)
    return null
  }
}

async function exportAndSync() {
  console.log('🔄 Syncing Sanity data with new schema structure...')
  
  try {
    const homepage = await client.fetch('*[_type == "homepage"][0]')
    
    if (homepage) {
      // Create the updated structure with backward compatibility
      const processedHomepage = {
        ...homepage,
        
        // Add empty structures for new schema fields that don't exist yet
        siteImages: {
          favicon: homepage.siteImages?.favicon ? processImageField(homepage.siteImages.favicon) : null,
          logo: homepage.siteImages?.logo ? processImageField(homepage.siteImages.logo) : null,
          mobileMenuIcon: homepage.siteImages?.mobileMenuIcon ? processImageField(homepage.siteImages.mobileMenuIcon) : null
        },
        
        // Keep hero as is, add video structure if needed
        hero: {
          ...homepage.hero,
          backgroundImage: homepage.hero?.backgroundImage ? processImageField(homepage.hero.backgroundImage) : null,
          videos: homepage.hero?.videos || {}
        },
        
        // Add empty service images structure
        serviceImages: {
          leasing: homepage.serviceImages?.leasing || {},
          development: homepage.serviceImages?.development || {},
          construction: homepage.serviceImages?.construction || {},
          siteSelection: homepage.serviceImages?.siteSelection || {}
        },
        
        // Legacy compatibility fields
        logoUrl: null, // Will be populated when images are added in Sanity
        favicon: null
      }
      
      const outputPath = join(process.cwd(), 'build', 'src', '_data', 'homepage-backup.json')
      writeFileSync(outputPath, JSON.stringify(processedHomepage, null, 2))
      
      console.log('✅ Data synced successfully!')
      console.log('📁 File updated:', outputPath)
      console.log('🎯 Next steps:')
      console.log('   1. Go to your Sanity Studio')
      console.log('   2. Edit the Homepage document')
      console.log('   3. Upload images to the new "Site Images" and "Service Images" sections')
      console.log('   4. Run the build again to sync the images')
      
    } else {
      console.log('❌ No homepage document found')
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

exportAndSync()

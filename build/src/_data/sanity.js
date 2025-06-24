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

module.exports = function() {
  console.log('🚀 SANITY DATA FUNCTION CALLED!');
  
  try {
    const backupPath = path.join(process.cwd(), 'src', '_data', 'homepage-backup.json');
    console.log('🔍 Looking for:', backupPath);
    
    if (fs.existsSync(backupPath)) {
      const data = fs.readFileSync(backupPath, 'utf-8');
      const homepage = JSON.parse(data);
      
      // Add build timestamp for cache busting
      homepage.buildTimestamp = generateTimestamp();
      
      console.log('✅ SUCCESS: Found and loaded JSON data');
      console.log('📊 Hero line1:', homepage.hero?.heading?.line1);
      console.log('🕒 Build timestamp:', homepage.buildTimestamp);
      
      return homepage;
    } else {
      console.log('❌ JSON file not found');
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
  
  console.log('🔄 Using fallback data');
  
  return {
    title: 'FALLBACK TITLE - DATA NOT LOADING',
    buildTimestamp: generateTimestamp(),
    hero: {
      heading: {
        line1: 'FALLBACK',
        line2: 'DATA',
        line3: 'NOT',
        line4: 'LOADING'
      }
    }
  };
};

const fs = require('fs');
const path = require('path');

module.exports = function() {
  console.log('🚀 SANITY DATA FUNCTION CALLED!');
  
  try {
    const backupPath = path.join(process.cwd(), 'src', '_data', 'homepage-backup.json');
    console.log('🔍 Looking for:', backupPath);
    
    if (fs.existsSync(backupPath)) {
      const data = fs.readFileSync(backupPath, 'utf-8');
      const homepage = JSON.parse(data);
      
      console.log('✅ SUCCESS: Found and loaded JSON data');
      console.log('📊 Hero line1:', homepage.hero?.heading?.line1);
      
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

/**
 * Run All Seeders
 * 
 * Executes all seeder files in the seeders folder
 * Usage: node seeders/run-all-seeders.js
 */

const fs = require('fs');
const path = require('path');
const sails = require('sails');

async function runAllSeeders() {
  console.log('🚀 Starting All Seeders...\n');

  try {
    // Get all seeder files
    const seedersDir = __dirname;
    const files = fs.readdirSync(seedersDir)
      .filter(file => file.endsWith('.seeder.js'))
      .sort(); // Run in alphabetical order

    if (files.length === 0) {
      console.log('⚠️  No seeder files found');
      return;
    }

    console.log(`📋 Found ${files.length} seeder(s):\n`);
    files.forEach((file, index) => {
      console.log(`  ${index + 1}. ${file}`);
    });
    console.log('');

    // Run each seeder
    for (const file of files) {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`▶️  Running: ${file}`);
      console.log('='.repeat(60));

      const seeder = require(path.join(seedersDir, file));
      
      if (typeof seeder !== 'function') {
        console.warn(`⚠️  ${file} does not export a function, skipping...`);
        continue;
      }

      try {
        await seeder();
        console.log(`✅ Completed: ${file}`);
      } catch (error) {
        console.error(`❌ Failed: ${file}`);
        console.error(error);
        // Continue with other seeders even if one fails
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('🎉 All seeders completed!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Error running seeders:', error);
    throw error;
  }
}

// Main execution
if (require.main === module) {
  // Load environment variables
  require('dotenv').config();
  
  console.log('⚙️  Lifting Sails...\n');

  sails.lift({
    hooks: { grunt: false },
    log: { level: 'warn' }
  }, async (err) => {
    if (err) {
      console.error('❌ Failed to lift Sails:', err);
      process.exit(1);
    }

    console.log('✅ Sails lifted successfully\n');

    try {
      await runAllSeeders();
      
      console.log('🔻 Lowering Sails...');
      sails.lower();
      
      console.log('✨ Done!\n');
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}

module.exports = runAllSeeders;

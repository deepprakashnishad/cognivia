/**
 * Cleanup Script: GlobalCognitiveProfile Scale Contamination
 * 
 * Problem: GlobalCognitiveProfile records may contain values outside 1-5 range
 * due to previous convergence math with difficultyScore multiplication.
 * 
 * This script:
 * 1. Finds all GlobalCognitiveProfile records with ANY value outside 1-5 range
 * 2. Resets them to empty state (questionCount = 0, globalCognitive = {})
 * 3. They will be rebuilt correctly on next answer processing
 * 
 * Usage:
 *   node scripts/cleanup-global-cognitive-contamination.js
 */

const path = require('path');
const Sails = require('sails').Sails;

async function cleanup() {
  console.log('[Cleanup] Starting GlobalCognitiveProfile contamination cleanup...\n');

  // Lift Sails app
  const sails = new Sails();
  await new Promise((resolve, reject) => {
    sails.lift({
      log: { level: 'warn' },
      hooks: { grunt: false },
      appPath: path.resolve(__dirname, '..')
    }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  try {
    // Fetch all GlobalCognitiveProfile records
    const profiles = await GlobalCognitiveProfile.find({});
    console.log(`[Cleanup] Found ${profiles.length} GlobalCognitiveProfile records.\n`);

    let contaminatedCount = 0;
    const contaminatedIds = [];

    // Check each record for values outside 1-5 range
    for (const profile of profiles) {
      const skills = profile.globalCognitive || {};
      let isContaminated = false;

      for (const [skill, value] of Object.entries(skills)) {
        if (typeof value === 'number' && (value < 1 || value > 5)) {
          isContaminated = true;
          console.log(
            `[Contamination] Profile ${profile.id} (student ${profile.studentId}) ` +
            `has ${skill} = ${value.toFixed(2)} (outside 1-5 range)`
          );
        }
      }

      if (isContaminated) {
        contaminatedCount++;
        contaminatedIds.push(profile.id);
      }
    }

    console.log(`\n[Cleanup] Found ${contaminatedCount} contaminated records.\n`);

    if (contaminatedCount === 0) {
      console.log('[Cleanup] No contamination detected. All values are within 1-5 range.');
      await sails.lower();
      return;
    }

    // Prompt for confirmation (in production, you'd want interactive input)
    console.log('[Cleanup] Will reset these records to empty state:');
    console.log(`           questionCount = 0, globalCognitive = {}`);
    console.log(`           They will be rebuilt on next answer processing.\n`);

    // Reset contaminated records
    for (const profileId of contaminatedIds) {
      await GlobalCognitiveProfile.updateOne({ id: profileId }).set({
        globalCognitive: {},
        questionCount: 0,
      });
    }

    console.log(`[Cleanup] Successfully reset ${contaminatedCount} contaminated records.`);
    console.log(`[Cleanup] Profiles will be rebuilt correctly on next answer processing.\n`);

  } catch (error) {
    console.error('[Cleanup] Error during cleanup:', error);
    throw error;
  } finally {
    // Lower Sails
    await sails.lower();
  }
}

// Run cleanup
cleanup()
  .then(() => {
    console.log('[Cleanup] Completed successfully.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[Cleanup] Failed:', err);
    process.exit(1);
  });

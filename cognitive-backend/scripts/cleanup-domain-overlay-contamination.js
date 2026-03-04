/**
 * cleanup-domain-overlay-contamination.js
 * 
 * One-time script to fix DomainCognitiveOverlay records that have
 * scale-contaminated values (20-23 range instead of 1-5).
 * 
 * Run this after restarting the server with the AdaptiveSkillUpdateService fix.
 * 
 * Usage:
 *   node scripts/cleanup-domain-overlay-contamination.js
 */

module.exports = {
  friendlyName: 'Cleanup domain overlay contamination',
  description: 'Reset DomainCognitiveOverlay records with contaminated values',

  fn: async function() {
    const contaminated = await DomainCognitiveOverlay.find({});
    
    let fixedCount = 0;
    let skippedCount = 0;

    for (const overlay of contaminated) {
      const skills = overlay.cognitiveSkills || {};
      let needsReset = false;

      // Check if any skill value is outside 1-5 range (contaminated)
      for (const [skill, value] of Object.entries(skills)) {
        if (typeof value === 'number' && (value < 1 || value > 5)) {
          needsReset = true;
          break;
        }
      }

      if (needsReset) {
        // Reset this overlay - will be recomputed on next question
        await DomainCognitiveOverlay.updateOne({ id: overlay.id }).set({
          cognitiveSkills: {},
          questionCount: 0,
        });
        
        fixedCount++;
        sails.log.info(
          `Reset contaminated DomainCognitiveOverlay: ` +
          `studentId=${overlay.studentId}, domainId=${overlay.domainId}`
        );
      } else {
        skippedCount++;
      }
    }

    sails.log.info(
      `\n✅ Cleanup complete!\n` +
      `   Fixed: ${fixedCount} records\n` +
      `   Skipped: ${skippedCount} records (already valid)\n`
    );

    return {
      success: true,
      fixed: fixedCount,
      skipped: skippedCount,
    };
  }
};

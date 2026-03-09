/**
 * migrate-subtopics.js
 * 
 * One-time migration script to normalize sub-topics from embedded objects
 * in SkillMatrix entries to standalone SubTopic records.
 * 
 * BEFORE: SkillMatrix.subTopics = [{ name, description, complexity, keywords }]
 * AFTER:  SkillMatrix.subTopics = ["slug-1", "slug-2"]
 *         SubTopic collection has normalized records
 * 
 * This script will:
 * 1. Extract all embedded sub-topic objects from SkillMatrix entries
 * 2. Create SubTopic records (avoiding duplicates by slug)
 * 3. Replace embedded objects with slug references in SkillMatrix
 * 4. Update all SkillMatrix entries
 * 
 * Usage:
 *   node scripts/migrate-subtopics.js
 * 
 * Options:
 *   --dry-run : Only show what would be migrated without making changes
 *   --verbose : Show detailed processing information
 */

const path = require('path');

// Command line flags
const isDryRun = process.argv.includes('--dry-run');
const isVerbose = process.argv.includes('--verbose');

// Statistics
const stats = {
  skillMatrixProcessed: 0,
  skillMatrixSkipped: 0,
  skillMatrixUpdated: 0,
  subTopicsCreated: 0,
  subTopicsReused: 0,
  errors: [],
};

// Cache for created/existing slugs to avoid duplicate DB queries
const slugCache = new Map();

/**
 * Generate slug from name (matches SubTopic.beforeCreate logic)
 */
function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Get or create SubTopic by data
 * Returns the slug
 */
async function getOrCreateSubTopic(subTopicData, context = '') {
  const slug = generateSlug(subTopicData.name);

  // Check cache first
  if (slugCache.has(slug)) {
    stats.subTopicsReused++;
    if (isVerbose) {
      console.log(`  ✓ Reusing existing sub-topic: ${slug}`);
    }
    return slug;
  }

  try {
    // Check if SubTopic already exists
    let existingSubTopic = await SubTopic.findOne({ slug, isActive: true });

    if (existingSubTopic) {
      slugCache.set(slug, existingSubTopic);
      stats.subTopicsReused++;
      if (isVerbose) {
        console.log(`  ✓ Found existing sub-topic: ${slug}`);
      }
      return slug;
    }

    // Create new SubTopic
    if (!isDryRun) {
      const newSubTopic = await SubTopic.create({
        slug,
        name: subTopicData.name,
        description: subTopicData.description || '',
        complexity: subTopicData.complexity || 'basic',
        keywords: subTopicData.keywords || [],
        prerequisites: subTopicData.prerequisites || [],
        estimatedHours: subTopicData.estimatedHours || 0,
        learningOutcomes: subTopicData.learningOutcomes || [],
        examples: subTopicData.examples || [],
        commonMisconceptions: subTopicData.commonMisconceptions || [],
        resources: subTopicData.resources || [],
        displayOrder: subTopicData.displayOrder || 0,
        isActive: true,
        metadata: subTopicData.metadata || {},
      }).fetch();

      slugCache.set(slug, newSubTopic);
      stats.subTopicsCreated++;
      console.log(`  ✓ Created new sub-topic: ${slug} (${subTopicData.name})`);
    } else {
      // Dry run
      slugCache.set(slug, { slug, name: subTopicData.name });
      stats.subTopicsCreated++;
      console.log(`  [DRY RUN] Would create sub-topic: ${slug} (${subTopicData.name})`);
    }

    return slug;
  } catch (err) {
    const errorMsg = `Failed to create/find sub-topic "${subTopicData.name}" (${context}): ${err.message}`;
    console.error(`  ✗ ${errorMsg}`);
    stats.errors.push(errorMsg);
    return null;
  }
}

/**
 * Process a single SkillMatrix entry
 */
async function processSkillMatrix(skillMatrix) {
  const context = `SkillMatrix ${skillMatrix.id} (Topic: ${skillMatrix.topicId}, Grade: ${skillMatrix.grade})`;

  if (isVerbose) {
    console.log(`\nProcessing ${context}`);
  }

  // Check if subTopics is already an array of strings (already migrated)
  if (Array.isArray(skillMatrix.subTopics) && skillMatrix.subTopics.length > 0) {
    const firstItem = skillMatrix.subTopics[0];
    
    // If first item is a string, assume already migrated
    if (typeof firstItem === 'string') {
      stats.skillMatrixSkipped++;
      if (isVerbose) {
        console.log(`  ⊘ Already migrated (has ${skillMatrix.subTopics.length} slug references)`);
      }
      return;
    }
  }

  // If subTopics is empty or doesn't exist, skip
  if (!skillMatrix.subTopics || skillMatrix.subTopics.length === 0) {
    stats.skillMatrixSkipped++;
    if (isVerbose) {
      console.log(`  ⊘ No sub-topics to migrate`);
    }
    return;
  }

  // Process embedded sub-topic objects
  const slugs = [];
  let hasErrors = false;

  for (const subTopicData of skillMatrix.subTopics) {
    // Should be an object with at least a 'name' field
    if (!subTopicData || typeof subTopicData !== 'object') {
      console.warn(`  ⚠ Invalid sub-topic data in ${context}: ${JSON.stringify(subTopicData)}`);
      continue;
    }

    if (!subTopicData.name) {
      console.warn(`  ⚠ Sub-topic without name in ${context}: ${JSON.stringify(subTopicData)}`);
      continue;
    }

    const slug = await getOrCreateSubTopic(subTopicData, context);
    if (slug) {
      slugs.push(slug);
    } else {
      hasErrors = true;
    }
  }

  // Update SkillMatrix with slug references
  if (slugs.length > 0 && !hasErrors) {
    if (!isDryRun) {
      await SkillMatrix.updateOne({ id: skillMatrix.id }).set({
        subTopics: slugs,
      });
      stats.skillMatrixUpdated++;
      console.log(`  ✓ Updated ${context} with ${slugs.length} slug references`);
    } else {
      stats.skillMatrixUpdated++;
      console.log(`  [DRY RUN] Would update ${context} with ${slugs.length} slug references: [${slugs.join(', ')}]`);
    }
  } else if (hasErrors) {
    const errorMsg = `Errors processing ${context} - not updating`;
    console.error(`  ✗ ${errorMsg}`);
    stats.errors.push(errorMsg);
  }

  stats.skillMatrixProcessed++;
}

/**
 * Main migration function
 */
async function runMigration() {
  console.log('\n' + '='.repeat(70));
  console.log('SubTopic Migration Script');
  console.log('='.repeat(70));
  
  if (isDryRun) {
    console.log('⚠ DRY RUN MODE - No changes will be made to the database');
  }
  
  console.log('\n');

  try {
    // Fetch all SkillMatrix entries
    console.log('Fetching SkillMatrix entries...');
    const allSkillMatrices = await SkillMatrix.find({});
    console.log(`Found ${allSkillMatrices.length} SkillMatrix entries\n`);

    if (allSkillMatrices.length === 0) {
      console.log('No SkillMatrix entries found. Nothing to migrate.');
      return;
    }

    // Process each SkillMatrix entry
    for (const skillMatrix of allSkillMatrices) {
      await processSkillMatrix(skillMatrix);
    }

    // Print summary
    console.log('\n' + '='.repeat(70));
    console.log('Migration Summary');
    console.log('='.repeat(70));
    console.log(`SkillMatrix Entries:`);
    console.log(`  - Processed:        ${stats.skillMatrixProcessed}`);
    console.log(`  - Updated:          ${stats.skillMatrixUpdated}`);
    console.log(`  - Skipped:          ${stats.skillMatrixSkipped}`);
    console.log(`\nSubTopic Records:`);
    console.log(`  - Created:          ${stats.subTopicsCreated}`);
    console.log(`  - Reused (existing):${stats.subTopicsReused}`);
    console.log(`  - Total unique:     ${slugCache.size}`);

    if (stats.errors.length > 0) {
      console.log(`\n⚠ Errors: ${stats.errors.length}`);
      console.log('First 5 errors:');
      stats.errors.slice(0, 5).forEach((err, idx) => {
        console.log(`  ${idx + 1}. ${err}`);
      });
    } else {
      console.log(`\n✓ No errors`);
    }

    if (isDryRun) {
      console.log('\n⚠ This was a DRY RUN - no changes were made.');
      console.log('Run without --dry-run to apply changes.');
    } else {
      console.log('\n✓ Migration completed successfully!');
    }

    console.log('='.repeat(70) + '\n');

  } catch (err) {
    console.error('\n✗ Migration failed with error:');
    console.error(err);
    throw err;
  }
}

/**
 * Bootstrap and run migration
 */
(async function () {
  // Load Sails app
  const sailsPath = path.resolve(__dirname, '..');
  const Sails = require('sails').Sails;
  let sails;

  try {
    console.log('Loading Sails app...');
    
    // Use callback-based lift wrapped in Promise
    sails = new Sails();
    await new Promise((resolve, reject) => {
      sails.lift({
        appPath: sailsPath,
        log: { level: 'warn' },
        hooks: { 
          grunt: false,
          sockets: false,
          pubsub: false,
          views: false,
        },
        models: {
          migrate: 'safe',
        },
      }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Models are now globally available via sails.models
    // Just verify they exist
    if (!sails.models.skillmatrix || !sails.models.subtopic) {
      throw new Error('Required models not found. Check that SkillMatrix.js and SubTopic.js exist in api/models/');
    }

    console.log('✓ Sails app loaded\n');

    // Run migration
    await runMigration();

  } catch (err) {
    console.error('\n✗ Script failed:', err);
    process.exit(1);
  } finally {
    if (sails) {
      await sails.lower();
    }
    process.exit(0);
  }
})();

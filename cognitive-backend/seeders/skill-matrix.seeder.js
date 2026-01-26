/**
 * Skill Matrix Seeder
 * 
 * Seeds skill progression matrices for topics across grades
 * Defines what sub-topics/skills are covered at each grade level
 * 
 * Can be run independently or via run-all-seeders
 */

require('dotenv').config();


/**
 * Sample Skill Matrix: Algebra across Grades 6-12
 * This represents the ~90% common curriculum across boards
 */
const algebraSkillMatrix = [
  {
    // Grade 6: Introduction to Algebra
    grade: 6,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Variables and Expressions',
        description: 'Understanding variables as unknown quantities and writing simple expressions',
        prerequisite: null,
        complexity: 'basic',
        keywords: ['variable', 'expression', 'unknown', 'algebraic notation']
      },
      {
        name: 'Simple Equations',
        description: 'Solving one-step equations (x + 5 = 10)',
        prerequisite: 'Variables and Expressions',
        complexity: 'basic',
        keywords: ['equation', 'solving', 'one-step', 'inverse operations']
      },
      {
        name: 'Substitution',
        description: 'Substituting values into expressions',
        prerequisite: 'Variables and Expressions',
        complexity: 'basic',
        keywords: ['substitution', 'evaluate', 'replace']
      }
    ],
    learningObjectives: [
      'Understand the concept of a variable',
      'Write simple algebraic expressions',
      'Solve one-step linear equations',
      'Evaluate expressions by substitution'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 12,
    bloomLevels: ['remember', 'understand', 'apply'],
    realWorldApplications: [
      'Shopping calculations (price + tax)',
      'Age problems',
      'Simple budgeting'
    ],
    commonMisconceptions: [
      'Confusing variables with multiplication (3x means 3 × x, not 3 and x)',
      'Not applying inverse operations correctly',
      'Forgetting order of operations'
    ]
  },
  {
    // Grade 7: Linear Equations
    grade: 7,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Two-Step Equations',
        description: 'Solving equations requiring two operations (2x + 3 = 11)',
        prerequisite: 'Simple Equations',
        complexity: 'intermediate',
        keywords: ['two-step', 'multi-step', 'linear equation']
      },
      {
        name: 'Equations with Variables on Both Sides',
        description: 'Solving equations like 2x + 3 = x + 7',
        prerequisite: 'Two-Step Equations',
        complexity: 'intermediate',
        keywords: ['both sides', 'collecting terms', 'simplification']
      },
      {
        name: 'Word Problems - Linear Equations',
        description: 'Translating real-world scenarios into equations',
        prerequisite: 'Two-Step Equations',
        complexity: 'intermediate',
        keywords: ['word problem', 'modeling', 'translation', 'application']
      },
      {
        name: 'Inequalities',
        description: 'Solving and graphing simple linear inequalities',
        prerequisite: 'Two-Step Equations',
        complexity: 'intermediate',
        keywords: ['inequality', 'greater than', 'less than', 'number line']
      }
    ],
    learningObjectives: [
      'Solve multi-step linear equations',
      'Solve equations with variables on both sides',
      'Translate word problems into equations',
      'Solve and represent linear inequalities'
    ],
    prerequisites: [
      { grade: 6, subTopic: 'Simple Equations' },
      { grade: 6, subTopic: 'Variables and Expressions' }
    ],
    difficultyRange: { min: 10, max: 25 },
    estimatedHours: 15,
    bloomLevels: ['understand', 'apply', 'analyze'],
    realWorldApplications: [
      'Profit and loss calculations',
      'Speed, distance, time problems',
      'Mixture problems',
      'Budget planning with constraints'
    ],
    commonMisconceptions: [
      'Flipping inequality sign without multiplying/dividing by negative',
      'Not distributing correctly when parentheses are involved',
      'Losing negative signs when moving terms'
    ]
  },
  {
    // Grade 8: Systems and Functions
    grade: 8,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Simultaneous Linear Equations',
        description: 'Solving systems of two equations (substitution and elimination)',
        prerequisite: 'Equations with Variables on Both Sides',
        complexity: 'intermediate',
        keywords: ['system', 'simultaneous', 'substitution', 'elimination']
      },
      {
        name: 'Linear Functions and Graphs',
        description: 'Understanding y = mx + c and graphing linear functions',
        prerequisite: null,
        complexity: 'intermediate',
        keywords: ['function', 'slope', 'intercept', 'graph', 'linear']
      },
      {
        name: 'Direct and Inverse Proportion',
        description: 'Algebraic representation of proportional relationships',
        prerequisite: null,
        complexity: 'intermediate',
        keywords: ['proportion', 'direct', 'inverse', 'variation']
      }
    ],
    learningObjectives: [
      'Solve systems of linear equations',
      'Graph linear functions',
      'Understand slope and y-intercept',
      'Model proportional relationships algebraically'
    ],
    prerequisites: [
      { grade: 7, subTopic: 'Two-Step Equations' },
      { grade: 7, subTopic: 'Equations with Variables on Both Sides' }
    ],
    difficultyRange: { min: 20, max: 35 },
    estimatedHours: 18,
    bloomLevels: ['understand', 'apply', 'analyze'],
    realWorldApplications: [
      'Currency conversion',
      'Recipe scaling',
      'Understanding graphs in news/media',
      'Cost analysis and break-even points'
    ],
    commonMisconceptions: [
      'Confusing direct and inverse proportion',
      'Not recognizing when to use substitution vs elimination',
      'Incorrectly calculating slope from two points'
    ]
  },
  {
    // Grade 9: Quadratics Introduction
    grade: 9,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Expanding and Factoring',
        description: 'Expanding brackets and factoring simple expressions',
        prerequisite: null,
        complexity: 'intermediate',
        keywords: ['expand', 'factor', 'distributive', 'common factor']
      },
      {
        name: 'Quadratic Equations - Factoring',
        description: 'Solving quadratics by factoring (x² + 5x + 6 = 0)',
        prerequisite: 'Expanding and Factoring',
        complexity: 'advanced',
        keywords: ['quadratic', 'factoring', 'roots', 'zero product property']
      },
      {
        name: 'Quadratic Formula',
        description: 'Using the quadratic formula to solve any quadratic',
        prerequisite: 'Quadratic Equations - Factoring',
        complexity: 'advanced',
        keywords: ['quadratic formula', 'discriminant', 'roots']
      },
      {
        name: 'Graphing Parabolas',
        description: 'Understanding quadratic function graphs (y = ax² + bx + c)',
        prerequisite: null,
        complexity: 'advanced',
        keywords: ['parabola', 'vertex', 'axis of symmetry', 'quadratic graph']
      }
    ],
    learningObjectives: [
      'Expand and factor algebraic expressions',
      'Solve quadratic equations by factoring',
      'Apply the quadratic formula',
      'Sketch and interpret parabolas'
    ],
    prerequisites: [
      { grade: 8, subTopic: 'Linear Functions and Graphs' },
      { grade: 7, subTopic: 'Two-Step Equations' }
    ],
    difficultyRange: { min: 25, max: 40 },
    estimatedHours: 20,
    bloomLevels: ['understand', 'apply', 'analyze'],
    realWorldApplications: [
      'Projectile motion (physics)',
      'Optimization problems (maximum/minimum)',
      'Area and perimeter problems',
      'Business profit modeling'
    ],
    commonMisconceptions: [
      'Forgetting ± in quadratic formula',
      'Incorrect factorization patterns',
      'Not checking discriminant for real roots',
      'Confusing vertex form with standard form'
    ]
  },
  {
    // Grade 10: Advanced Algebra
    grade: 10,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Polynomials',
        description: 'Operations with polynomials, factor theorem, remainder theorem',
        prerequisite: 'Expanding and Factoring',
        complexity: 'advanced',
        keywords: ['polynomial', 'factor theorem', 'remainder', 'synthetic division']
      },
      {
        name: 'Rational Expressions',
        description: 'Simplifying and operating with algebraic fractions',
        prerequisite: null,
        complexity: 'advanced',
        keywords: ['rational', 'fraction', 'simplify', 'LCD']
      },
      {
        name: 'Exponential and Logarithmic Functions',
        description: 'Understanding exponential growth/decay and logarithms',
        prerequisite: null,
        complexity: 'advanced',
        keywords: ['exponential', 'logarithm', 'growth', 'decay']
      }
    ],
    learningObjectives: [
      'Perform operations on polynomials',
      'Apply factor and remainder theorems',
      'Simplify rational expressions',
      'Solve exponential and logarithmic equations'
    ],
    prerequisites: [
      { grade: 9, subTopic: 'Expanding and Factoring' },
      { grade: 9, subTopic: 'Quadratic Equations - Factoring' }
    ],
    difficultyRange: { min: 35, max: 50 },
    estimatedHours: 22,
    bloomLevels: ['apply', 'analyze', 'evaluate'],
    realWorldApplications: [
      'Compound interest',
      'Population growth models',
      'Radioactive decay',
      'pH calculations (chemistry)'
    ],
    commonMisconceptions: [
      'Applying exponent rules incorrectly',
      'Confusing log laws with exponent laws',
      'Not finding common denominators for rational expressions',
      'Forgetting domain restrictions'
    ]
  },
  {
    // Grade 11: Functions and Relations
    grade: 11,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Functions - Domain and Range',
        description: 'Understanding functions, composition, and inverse functions',
        prerequisite: null,
        complexity: 'advanced',
        keywords: ['function', 'domain', 'range', 'composition', 'inverse']
      },
      {
        name: 'Sequences and Series',
        description: 'Arithmetic and geometric sequences, sum formulas',
        prerequisite: null,
        complexity: 'advanced',
        keywords: ['sequence', 'series', 'arithmetic', 'geometric', 'sum']
      },
      {
        name: 'Mathematical Induction',
        description: 'Proving statements using mathematical induction',
        prerequisite: 'Sequences and Series',
        complexity: 'expert',
        keywords: ['induction', 'proof', 'base case', 'inductive step']
      }
    ],
    learningObjectives: [
      'Analyze functions and their properties',
      'Work with sequences and series',
      'Apply mathematical induction',
      'Understand function transformations'
    ],
    prerequisites: [
      { grade: 10, subTopic: 'Exponential and Logarithmic Functions' },
      { grade: 9, subTopic: 'Graphing Parabolas' }
    ],
    difficultyRange: { min: 40, max: 55 },
    estimatedHours: 24,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Financial planning (annuities)',
      'Computer algorithms',
      'Data transformation',
      'Signal processing'
    ],
    commonMisconceptions: [
      'Confusing sequence and series',
      'Incorrect application of sum formulas',
      'Not verifying both base and inductive steps',
      'Confusing function composition order'
    ]
  },
  {
    // Grade 12: Advanced Topics
    grade: 12,
    topicName: 'Algebra',
    subTopics: [
      {
        name: 'Matrices and Determinants',
        description: 'Matrix operations and solving systems using matrices',
        prerequisite: null,
        complexity: 'expert',
        keywords: ['matrix', 'determinant', 'inverse', 'system of equations']
      },
      {
        name: 'Differential Equations Introduction',
        description: 'Basic first-order differential equations',
        prerequisite: null,
        complexity: 'expert',
        keywords: ['differential', 'rate of change', 'solution', 'initial value']
      },
      {
        name: 'Complex Numbers',
        description: 'Operations with complex numbers, Argand diagram',
        prerequisite: null,
        complexity: 'expert',
        keywords: ['complex', 'imaginary', 'conjugate', 'modulus', 'argument']
      }
    ],
    learningObjectives: [
      'Perform matrix operations',
      'Solve systems using matrices',
      'Solve basic differential equations',
      'Work with complex numbers'
    ],
    prerequisites: [
      { grade: 11, subTopic: 'Functions - Domain and Range' },
      { grade: 10, subTopic: 'Polynomials' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 26,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Computer graphics transformations',
      'Physics modeling (motion, circuits)',
      'Engineering problems',
      'Quantum mechanics basics'
    ],
    commonMisconceptions: [
      'Matrix multiplication is not commutative',
      'Confusing complex conjugate with inverse',
      'Not understanding when determinant is zero',
      'Incorrect separation of variables in DEs'
    ]
  }
];

async function seedSkillMatrix() {
  try {
    console.log('🌱 Starting Skill Matrix Seeder...');
    console.log('📐 Topic: Algebra (Grades 6-12)\n');

    // First, find or create the Algebra topic
    let algebraTopic = await Topic.findOne({ name: 'Algebra' });
    
    if (!algebraTopic) {
      console.log('📝 Creating Algebra topic...');
      algebraTopic = await Topic.create({
        name: 'Algebra',
        slug: 'algebra',
        description: 'Mathematical study of symbols and rules for manipulating those symbols. Includes equations, functions, and abstract structures.',
        domain: ['Math'],
        isActive: true,
        difficultyRange: { min: 1, max: 60 },
        gradeRange: { min: 6, max: 12 },
        keywords: ['algebra', 'equations', 'variables', 'functions', 'polynomials'],
        prerequisites: [],
        learningOutcomes: ['Solve equations', 'Understand functions', 'Work with abstract mathematical concepts'],
        estimatedMinutes: 30,
        questionCount: 0,
        totalAttempts: 0,
        metadata: {}
      }).fetch();
      console.log('✅ Algebra topic created\n');
    } else {
      console.log('✅ Algebra topic found\n');
    }

    // Seed skill matrix entries
    let createdCount = 0;
    let skippedCount = 0;

    for (const entry of algebraSkillMatrix) {
      // Check if entry already exists
      const existing = await SkillMatrix.findOne({ 
        topicId: algebraTopic.id, 
        grade: entry.grade 
      });

      if (existing) {
        console.log(`⏭️  Grade ${entry.grade} - Already exists, skipping...`);
        skippedCount++;
        continue;
      }

      // Create skill matrix entry
      await SkillMatrix.create({
        topicId: algebraTopic.id,
        grade: entry.grade,
        subTopics: entry.subTopics,
        learningObjectives: entry.learningObjectives,
        prerequisites: entry.prerequisites,
        difficultyRange: entry.difficultyRange,
        boards: [], // Universal (90% common)
        estimatedHours: entry.estimatedHours,
        bloomLevels: entry.bloomLevels,
        realWorldApplications: entry.realWorldApplications,
        commonMisconceptions: entry.commonMisconceptions,
        isActive: true,
        metadata: {}
      }).fetch();

      console.log(`✅ Grade ${entry.grade} - ${entry.subTopics.length} sub-topics (${entry.estimatedHours}h estimated)`);
      entry.subTopics.forEach(st => {
        console.log(`   • ${st.name} [${st.complexity}]`);
      });
      console.log('');
      
      createdCount++;
    }

    console.log('='.repeat(60));
    console.log('✨ Skill Matrix seeding completed!');
    console.log(`📊 Created: ${createdCount} entries`);
    console.log(`⏭️  Skipped: ${skippedCount} entries`);
    console.log(`📚 Total sub-topics seeded: ${algebraSkillMatrix.reduce((sum, e) => sum + e.subTopics.length, 0)}`);
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Error seeding skill matrix:', error);
    throw error;
  }
}

// Export for use in run-all-seeders
module.exports = seedSkillMatrix;

// Allow running independently
if (require.main === module) {
  // Load environment variables
  require('dotenv').config();
  
  const sails = require('sails');

  sails.lift({
    hooks: { grunt: false },
    log: { level: 'warn' }
  }, async (err) => {
    if (err) {
      console.error('❌ Failed to lift Sails:', err);
      process.exit(1);
    }

    try {
      await seedSkillMatrix();
      sails.lower();
      process.exit(0);
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      sails.lower();
      process.exit(1);
    }
  });
}

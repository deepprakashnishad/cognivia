/**
 * Skill Matrix Seeder
 * 
 * Seeds cognitive skill progression matrices across grades
 * Focuses on THINKING ABILITIES and PRACTICAL APPLICATION, not memorization
 * 
 * PHILOSOPHY:
 * - Train students to THINK and APPLY, not just recall
 * - Real-world scenarios with access to resources (AI, Google, calculator)
 * - Progressive complexity from simple to complex reasoning
 * - Cross-domain transferable cognitive skills
 * 
 * Can be run independently or via run-all-seeders
 */

require('dotenv').config();
const grading = require('../api/utils/grading');

const toGradeCode = (grade) => {
  if (!grade) {
    return grade;
  }

  const gradeEntry = grading.GRADES.find((entry) => entry.order === grade || entry.code === grade);
  if (!gradeEntry) {
    throw new Error(`Invalid grade. Expected grade order or code, got: ${grade}`);
  }

  return gradeEntry.code;
};

const mapGradeRange = (range) => {
  if (!range) {
    return range;
  }

  return {
    ...range,
    min: toGradeCode(range.min),
    max: toGradeCode(range.max),
  };
};

const mapPrerequisites = (prerequisites) => {
  if (!Array.isArray(prerequisites)) {
    return prerequisites;
  }

  return prerequisites.map((prereq) => ({
    ...prereq,
    gradeCode: toGradeCode(prereq.grade || prereq.gradeCode),
    grade: undefined,
  }));
};

/**
 * COGNITIVE SKILL TOPICS
 * 
 * These are thinking abilities that apply across domains:
 * - Logical Reasoning
 * - Pattern Recognition
 * - Resource Optimization
 * - System Design
 * - Critical Thinking
 * - Analytical Problem Solving
 * - Ethical Decision Making
 */

const topicsData = [
  {
    name: 'Logical Reasoning',
    slug: 'logical-reasoning',
    description: 'Ability to think logically, identify patterns, spot flaws in arguments, and construct valid reasoning chains. Essential for problem-solving across all domains.',
    domain: ['General', 'Math', 'CS'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '🧠',
    color: '#3B82F6',
  },
  {
    name: 'Pattern Recognition',
    slug: 'pattern-recognition',
    description: 'Identifying patterns in data, sequences, systems, and situations. Critical for prediction, optimization, and understanding complex systems.',
    domain: ['Math', 'CS', 'General'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '🔍',
    color: '#10B981',
  },
  {
    name: 'Resource Optimization',
    slug: 'resource-optimization',
    description: 'Allocating limited resources (time, money, materials) effectively under constraints. Real-world decision-making with trade-offs.',
    domain: ['Math', 'General'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '⚖️',
    color: '#F59E0B',
  },
  {
    name: 'System Design & Architecture',
    slug: 'system-design',
    description: 'Breaking down complex problems, designing solutions with constraints, considering stakeholder needs, and planning implementations.',
    domain: ['CS', 'General'],
    gradeRange: { min: 8, max: 12 },
    difficultyRange: { min: 15, max: 60 },
    icon: '🏗️',
    color: '#8B5CF6',
  },
  {
    name: 'Critical Thinking & Evaluation',
    slug: 'critical-thinking',
    description: 'Assessing information quality, detecting bias, evaluating arguments, and making informed judgments based on evidence.',
    domain: ['General'],
    gradeRange: { min: 7, max: 12 },
    difficultyRange: { min: 10, max: 60 },
    icon: '🎯',
    color: '#EF4444',
  },
  {
    name: 'Analytical Problem Solving',
    slug: 'analytical-problem-solving',
    description: 'Breaking down complex problems systematically, identifying root causes, and developing structured solutions.',
    domain: ['General', 'Math', 'CS'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '🔬',
    color: '#06B6D4',
  },
  {
    name: 'Ethical Decision Making',
    slug: 'ethical-decision-making',
    description: 'Making decisions considering moral implications, stakeholder impacts, and long-term consequences. Balancing competing values.',
    domain: ['General'],
    gradeRange: { min: 8, max: 12 },
    difficultyRange: { min: 20, max: 60 },
    icon: '⚖️',
    color: '#EC4899',
  },
  {
    name: 'Problem Decomposition',
    slug: 'problem-decomposition',
    description: 'Break complex, messy problems into smaller, manageable parts. Essential first step for all problem-solving. Master the divide-and-conquer approach.',
    domain: ['General', 'Math', 'CS'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '🧩',
    color: '#F97316',
  },
  {
    name: 'Abstraction & Generalization',
    slug: 'abstraction-generalization',
    description: 'Extract general principles from specific examples. Apply learned patterns to new situations. Essential for transferable learning and adapting skills to real-world contexts.',
    domain: ['General', 'Math', 'CS'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '🎭',
    color: '#7C3AED',
  },
  {
    name: 'Structured Communication',
    slug: 'structured-communication',
    description: 'Present solutions clearly, explain reasoning in logical steps, communicate complex ideas effectively. Critical for interviews, teamwork, and professional success.',
    domain: ['General'],
    gradeRange: { min: 6, max: 12 },
    difficultyRange: { min: 1, max: 60 },
    icon: '💬',
    color: '#14B8A6',
  },
];

/**
 * SKILL MATRICES - Progressive cognitive development
 */
const logicalReasoningMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Logical Reasoning',
    subTopics: [
      {
        name: 'Basic If-Then Logic',
        description: 'Understanding simple conditional statements and their outcomes',
        realWorldContext: 'Following rules, understanding cause-effect in daily life',
        allowedResources: ['notes', 'examples'],
        complexity: 'basic',
        keywords: ['if-then', 'conditional', 'cause', 'effect']
      },
      {
        name: 'Pattern-Based Deduction',
        description: 'Making logical conclusions based on observed patterns',
        realWorldContext: 'Predicting weather, understanding routines, making simple predictions',
        allowedResources: ['calculator', 'notes'],
        complexity: 'basic',
        keywords: ['pattern', 'deduction', 'inference', 'conclusion']
      },
      {
        name: 'Simple Elimination',
        description: 'Ruling out impossible options through logical reasoning',
        realWorldContext: 'Making choices by eliminating bad options, solving simple puzzles',
        allowedResources: ['paper', 'pencil'],
        complexity: 'basic',
        keywords: ['elimination', 'process of elimination', 'ruling out']
      }
    ],
    learningObjectives: [
      'Understand basic conditional logic',
      'Make simple deductions from given information',
      'Use elimination to solve problems',
      'Apply logic to everyday situations'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 10,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Following recipes and instructions',
      'Understanding game rules',
      'Making simple predictions',
      'Solving basic puzzles'
    ],
    commonMisconceptions: [
      'Confusing correlation with causation',
      'Assuming if-then works both ways',
      'Missing that "if not A" doesn\'t mean "then not B"'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Logical Reasoning',
    subTopics: [
      {
        name: 'Multi-Step Reasoning',
        description: 'Chaining multiple logical steps to reach conclusions',
        realWorldContext: 'Planning multi-step tasks, debugging processes, following complex instructions',
        allowedResources: ['calculator', 'notes', 'diagrams'],
        complexity: 'intermediate',
        keywords: ['multi-step', 'chain reasoning', 'sequential logic']
      },
      {
        name: 'Identifying Logical Fallacies',
        description: 'Spotting flaws in arguments and reasoning',
        realWorldContext: 'Evaluating advertisements, detecting misleading claims, critical reading',
        allowedResources: ['internet', 'reference materials'],
        complexity: 'intermediate',
        keywords: ['fallacy', 'false logic', 'flawed reasoning', 'bias']
      },
      {
        name: 'Proof by Contradiction',
        description: 'Proving something by showing the opposite leads to impossibility',
        realWorldContext: 'Debugging code, troubleshooting problems, eliminating root causes',
        allowedResources: ['calculator', 'notes', 'examples'],
        complexity: 'intermediate',
        keywords: ['contradiction', 'proof', 'impossibility', 'negation']
      }
    ],
    learningObjectives: [
      'Chain multiple logical steps together',
      'Identify common logical fallacies',
      'Use proof by contradiction',
      'Evaluate strength of arguments'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Basic If-Then Logic' }
    ],
    difficultyRange: { min: 15, max: 30 },
    estimatedHours: 15,
    bloomLevels: ['apply', 'analyze'],
    realWorldApplications: [
      'Detecting scams and misleading ads',
      'Debugging technical problems',
      'Evaluating news and social media posts',
      'Making better decisions'
    ],
    commonMisconceptions: [
      'Thinking all formal-sounding arguments are valid',
      'Confusing complex wording with logical correctness',
      'Missing hidden assumptions in arguments'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Logical Reasoning',
    subTopics: [
      {
        name: 'Formal Logic & Symbolic Reasoning',
        description: 'Using formal logical notation and symbols to represent arguments',
        realWorldContext: 'Programming logic, database queries, formal verification',
        allowedResources: ['internet', 'AI tools', 'calculator', 'any'],
        complexity: 'advanced',
        keywords: ['formal logic', 'symbolic', 'propositional logic', 'truth tables']
      },
      {
        name: 'Quantified Statements',
        description: 'Reasoning with "all", "some", "none" statements',
        realWorldContext: 'Understanding research claims, data analysis, making generalizations',
        allowedResources: ['internet', 'AI tools', 'calculator'],
        complexity: 'advanced',
        keywords: ['universal', 'existential', 'quantifier', 'generalization']
      },
      {
        name: 'Logical Argument Construction',
        description: 'Building valid, sound arguments from premises to conclusion',
        realWorldContext: 'Writing persuasive essays, making business cases, debating effectively',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['argument', 'premises', 'conclusion', 'validity', 'soundness']
      }
    ],
    learningObjectives: [
      'Use formal logical notation',
      'Reason with quantified statements',
      'Construct valid arguments',
      'Evaluate logical soundness of complex arguments'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Multi-Step Reasoning' },
      { grade: 'GRADE_8', subTopic: 'Identifying Logical Fallacies' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 20,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Writing clear code and documentation',
      'Making business proposals',
      'Legal reasoning and contracts',
      'Scientific hypothesis testing'
    ],
    commonMisconceptions: [
      'Thinking validity means the conclusion is true',
      'Confusing "valid" with "sound"',
      'Assuming formal logic applies directly to fuzzy real-world situations'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'Logical Reasoning',
    subTopics: [
      {
        name: 'Reasoning with Incomplete Information',
        description: 'Making logical conclusions when data is missing or uncertain',
        realWorldContext: 'Real-world decision making, research, business strategy',
        allowedResources: ['internet', 'AI tools', 'calculator', 'any'],
        complexity: 'expert',
        keywords: ['incomplete information', 'uncertainty', 'probability', 'inference']
      },
      {
        name: 'Meta-Logic & Reasoning About Reasoning',
        description: 'Analyzing reasoning processes themselves, understanding limits of logic',
        realWorldContext: 'Understanding AI limitations, paradoxes, philosophical questions',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['meta-logic', 'self-reference', 'paradox', 'limits of logic']
      },
      {
        name: 'Applied Logic in Complex Systems',
        description: 'Using logic to analyze and solve real-world complex problems',
        realWorldContext: 'System design, policy analysis, strategic planning',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['complex systems', 'emergent behavior', 'feedback loops']
      }
    ],
    learningObjectives: [
      'Reason effectively with incomplete information',
      'Understand limits and paradoxes of logic',
      'Apply logical reasoning to complex real-world systems',
      'Make sound decisions under uncertainty'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Formal Logic & Symbolic Reasoning' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 25,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Strategic business decisions',
      'Policy analysis and recommendations',
      'Complex system design',
      'Research under uncertainty'
    ],
    commonMisconceptions: [
      'Thinking more data always leads to better decisions',
      'Believing logic alone can solve all problems',
      'Missing that real systems have feedback and complexity'
    ]
  }
];

const patternRecognitionMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Pattern Recognition',
    subTopics: [
      {
        name: 'Sequence Patterns',
        description: 'Identifying patterns in number and shape sequences',
        realWorldContext: 'Predicting next events, understanding routines, completing patterns',
        allowedResources: ['calculator', 'paper'],
        complexity: 'basic',
        keywords: ['sequence', 'pattern', 'next', 'predict']
      },
      {
        name: 'Visual Pattern Recognition',
        description: 'Identifying patterns in images, shapes, and spatial arrangements',
        realWorldContext: 'Reading maps, understanding charts, organizing spaces',
        allowedResources: ['ruler', 'paper'],
        complexity: 'basic',
        keywords: ['visual', 'spatial', 'arrangement', 'symmetry']
      }
    ],
    learningObjectives: [
      'Identify patterns in sequences',
      'Predict next elements in patterns',
      'Recognize visual and spatial patterns',
      'Apply patterns to solve problems'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 8,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Predicting trends in data',
      'Understanding recurring events',
      'Organizing information efficiently'
    ],
    commonMisconceptions: [
      'Thinking there\'s only one correct pattern',
      'Missing non-obvious patterns',
      'Over-complicating simple patterns'
    ]
  },
  {
    grade: 'GRADE_9',
    topicName: 'Pattern Recognition',
    subTopics: [
      {
        name: 'Data Pattern Analysis',
        description: 'Finding patterns in datasets, trends, and correlations',
        realWorldContext: 'Analyzing sales data, understanding social media trends, market research',
        allowedResources: ['calculator', 'spreadsheet', 'internet'],
        complexity: 'intermediate',
        keywords: ['data', 'trend', 'correlation', 'analysis']
      },
      {
        name: 'Algorithmic Pattern Thinking',
        description: 'Recognizing algorithmic patterns and repetitive processes',
        realWorldContext: 'Automating tasks, writing efficient code, optimizing processes',
        allowedResources: ['computer', 'internet', 'AI tools'],
        complexity: 'intermediate',
        keywords: ['algorithm', 'recursion', 'iteration', 'optimization']
      }
    ],
    learningObjectives: [
      'Analyze patterns in data',
      'Identify trends and correlations',
      'Recognize algorithmic patterns',
      'Apply patterns to automate solutions'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Sequence Patterns' }
    ],
    difficultyRange: { min: 20, max: 40 },
    estimatedHours: 15,
    bloomLevels: ['analyze', 'apply'],
    realWorldApplications: [
      'Data analysis and visualization',
      'Process automation',
      'Predictive modeling',
      'Algorithm design'
    ],
    commonMisconceptions: [
      'Confusing correlation with causation',
      'Missing patterns hidden in noise',
      'Over-fitting patterns to limited data'
    ]
  },
  {
    grade: 'GRADE_11',
    topicName: 'Pattern Recognition',
    subTopics: [
      {
        name: 'Complex System Patterns',
        description: 'Identifying emergent patterns in complex adaptive systems',
        realWorldContext: 'Understanding market dynamics, social behavior, ecosystems',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['complexity', 'emergence', 'feedback', 'nonlinear']
      },
      {
        name: 'Anomaly Detection',
        description: 'Spotting deviations from expected patterns',
        realWorldContext: 'Fraud detection, quality control, security monitoring',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['anomaly', 'outlier', 'deviation', 'exception']
      }
    ],
    learningObjectives: [
      'Recognize patterns in complex systems',
      'Detect anomalies and outliers',
      'Understand emergent behavior',
      'Apply pattern recognition to real-world systems'
    ],
    prerequisites: [
      { grade: 'GRADE_9', subTopic: 'Data Pattern Analysis' }
    ],
    difficultyRange: { min: 35, max: 55 },
    estimatedHours: 18,
    bloomLevels: ['analyze', 'evaluate'],
    realWorldApplications: [
      'Fraud and anomaly detection',
      'Market trend analysis',
      'System health monitoring',
      'Behavioral pattern analysis'
    ],
    commonMisconceptions: [
      'Expecting linear patterns in nonlinear systems',
      'Missing emergent patterns',
      'False positive anomaly detection'
    ]
  }
];

const resourceOptimizationMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Resource Optimization',
    subTopics: [
      {
        name: 'Simple Allocation',
        description: 'Dividing resources fairly or optimally among options',
        realWorldContext: 'Sharing items, dividing tasks, budgeting allowance',
        allowedResources: ['calculator', 'paper'],
        complexity: 'basic',
        keywords: ['allocation', 'division', 'fair share', 'distribution']
      },
      {
        name: 'Basic Trade-offs',
        description: 'Understanding you can\'t have everything - making choices',
        realWorldContext: 'Choosing activities, spending money, managing time',
        allowedResources: ['notes', 'calculator'],
        complexity: 'basic',
        keywords: ['trade-off', 'choice', 'opportunity cost', 'priority']
      }
    ],
    learningObjectives: [
      'Allocate resources fairly',
      'Understand basic trade-offs',
      'Make simple optimization decisions',
      'Prioritize options'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 10,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Budgeting pocket money',
      'Managing homework time',
      'Sharing resources with friends',
      'Planning activities'
    ],
    commonMisconceptions: [
      'Thinking "fair" always means "equal"',
      'Not considering hidden costs',
      'Ignoring opportunity cost'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Resource Optimization',
    subTopics: [
      {
        name: 'Multi-Constraint Optimization',
        description: 'Optimizing with multiple competing constraints (budget, time, quality)',
        realWorldContext: 'Planning events, project management, shopping with constraints',
        allowedResources: ['calculator', 'spreadsheet', 'internet'],
        complexity: 'intermediate',
        keywords: ['constraint', 'optimization', 'feasibility', 'multi-objective']
      },
      {
        name: 'Cost-Benefit Analysis',
        description: 'Weighing costs against benefits to make informed decisions',
        realWorldContext: 'Major purchases, educational choices, career planning',
        allowedResources: ['calculator', 'internet', 'notes'],
        complexity: 'intermediate',
        keywords: ['cost', 'benefit', 'analysis', 'ROI', 'value']
      }
    ],
    learningObjectives: [
      'Optimize with multiple constraints',
      'Perform cost-benefit analysis',
      'Balance competing objectives',
      'Make data-driven allocation decisions'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Basic Trade-offs' }
    ],
    difficultyRange: { min: 15, max: 35 },
    estimatedHours: 15,
    bloomLevels: ['apply', 'analyze'],
    realWorldApplications: [
      'Planning school events within budget',
      'Optimizing study time allocation',
      'Making purchase decisions',
      'Resource allocation in group projects'
    ],
    commonMisconceptions: [
      'Optimizing for one factor while ignoring others',
      'Not considering long-term consequences',
      'Missing hidden constraints'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Resource Optimization',
    subTopics: [
      {
        name: 'Strategic Resource Planning',
        description: 'Long-term resource allocation considering uncertainty',
        realWorldContext: 'Career planning, college selection, investment decisions',
        allowedResources: ['internet', 'AI tools', 'calculator', 'any'],
        complexity: 'advanced',
        keywords: ['strategy', 'planning', 'uncertainty', 'risk']
      },
      {
        name: 'Optimization Under Uncertainty',
        description: 'Making optimal decisions when outcomes are uncertain',
        realWorldContext: 'Investment decisions, insurance, risk management',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['uncertainty', 'risk', 'probability', 'expected value']
      }
    ],
    learningObjectives: [
      'Plan resource allocation strategically',
      'Optimize under uncertainty',
      'Consider risk in decisions',
      'Balance short and long-term goals'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Multi-Constraint Optimization' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 18,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'College and career planning',
      'Investment portfolio management',
      'Business resource allocation',
      'Risk management'
    ],
    commonMisconceptions: [
      'Ignoring uncertainty in planning',
      'Over-optimizing for worst-case scenarios',
      'Not considering option value'
    ]
  }
];

const systemDesignMatrix = [
  {
    grade: 'GRADE_8',
    topicName: 'System Design & Architecture',
    subTopics: [
      {
        name: 'Problem Decomposition',
        description: 'Breaking complex problems into manageable sub-problems',
        realWorldContext: 'Planning projects, organizing tasks, understanding systems',
        allowedResources: ['paper', 'notes', 'diagrams'],
        complexity: 'intermediate',
        keywords: ['decomposition', 'breakdown', 'modularity', 'divide-and-conquer']
      },
      {
        name: 'Requirement Gathering',
        description: 'Understanding what a solution needs to do through questioning',
        realWorldContext: 'Planning events, understanding assignments, clarifying goals',
        allowedResources: ['notes', 'internet'],
        complexity: 'intermediate',
        keywords: ['requirements', 'stakeholder', 'constraints', 'needs']
      }
    ],
    learningObjectives: [
      'Break problems into sub-problems',
      'Gather and clarify requirements',
      'Identify stakeholders and constraints',
      'Think systematically about solutions'
    ],
    prerequisites: [],
    difficultyRange: { min: 15, max: 30 },
    estimatedHours: 12,
    bloomLevels: ['analyze', 'apply'],
    realWorldApplications: [
      'Planning school projects',
      'Organizing events',
      'Understanding how systems work',
      'Breaking down complex tasks'
    ],
    commonMisconceptions: [
      'Jumping to solutions before understanding problems',
      'Missing key stakeholders',
      'Not clarifying ambiguous requirements'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'System Design & Architecture',
    subTopics: [
      {
        name: 'Architecture Design',
        description: 'Designing high-level structure of systems and solutions',
        realWorldContext: 'Designing apps, organizing workflows, structuring projects',
        allowedResources: ['internet', 'AI tools', 'diagrams', 'any'],
        complexity: 'advanced',
        keywords: ['architecture', 'design', 'components', 'interfaces']
      },
      {
        name: 'Trade-off Analysis in Design',
        description: 'Balancing competing design goals (speed vs accuracy, cost vs quality)',
        realWorldContext: 'Engineering decisions, product design, solution selection',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['trade-off', 'design decision', 'constraints', 'optimization']
      }
    ],
    learningObjectives: [
      'Design system architectures',
      'Analyze design trade-offs',
      'Consider scalability and maintainability',
      'Justify design decisions'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Problem Decomposition' }
    ],
    difficultyRange: { min: 30, max: 55 },
    estimatedHours: 20,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Software architecture',
      'Product design',
      'Process optimization',
      'System planning'
    ],
    commonMisconceptions: [
      'Over-engineering simple problems',
      'Not considering future changes',
      'Ignoring non-functional requirements'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'System Design & Architecture',
    subTopics: [
      {
        name: 'Complex System Design',
        description: 'Designing systems with multiple components, interactions, and constraints',
        realWorldContext: 'Large-scale applications, distributed systems, complex workflows',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['complexity', 'scalability', 'distributed', 'integration']
      },
      {
        name: 'Design for Failure & Resilience',
        description: 'Anticipating and handling failures in systems',
        realWorldContext: 'Fault-tolerant systems, backup planning, risk mitigation',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['resilience', 'failure', 'redundancy', 'recovery']
      }
    ],
    learningObjectives: [
      'Design complex multi-component systems',
      'Plan for failure and recovery',
      'Consider scalability and performance',
      'Make architectural decisions with justification'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Architecture Design' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 25,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Enterprise system design',
      'Cloud architecture',
      'Infrastructure planning',
      'Business continuity planning'
    ],
    commonMisconceptions: [
      'Assuming systems never fail',
      'Over-optimizing for current scale',
      'Neglecting monitoring and observability'
    ]
  }
];

const criticalThinkingMatrix = [
  {
    grade: 'GRADE_7',
    topicName: 'Critical Thinking & Evaluation',
    subTopics: [
      {
        name: 'Source Evaluation',
        description: 'Assessing credibility and reliability of information sources',
        realWorldContext: 'Evaluating websites, news articles, social media posts',
        allowedResources: ['internet', 'any'],
        complexity: 'basic',
        keywords: ['source', 'credibility', 'reliability', 'bias']
      },
      {
        name: 'Fact vs Opinion',
        description: 'Distinguishing between facts and opinions in information',
        realWorldContext: 'Reading news, evaluating claims, analyzing arguments',
        allowedResources: ['internet', 'notes'],
        complexity: 'basic',
        keywords: ['fact', 'opinion', 'claim', 'evidence']
      }
    ],
    learningObjectives: [
      'Evaluate source credibility',
      'Distinguish facts from opinions',
      'Identify bias in information',
      'Make evidence-based judgments'
    ],
    prerequisites: [],
    difficultyRange: { min: 10, max: 25 },
    estimatedHours: 12,
    bloomLevels: ['analyze', 'evaluate'],
    realWorldApplications: [
      'Evaluating online information',
      'Detecting fake news',
      'Making informed decisions',
      'Research skills'
    ],
    commonMisconceptions: [
      'Trusting all published information',
      'Confusing strong opinions with facts',
      'Missing subtle bias'
    ]
  },
  {
    grade: 'GRADE_9',
    topicName: 'Critical Thinking & Evaluation',
    subTopics: [
      {
        name: 'Argument Analysis',
        description: 'Breaking down and evaluating arguments for validity and strength',
        realWorldContext: 'Analyzing debates, evaluating proposals, critical reading',
        allowedResources: ['internet', 'AI tools', 'notes'],
        complexity: 'intermediate',
        keywords: ['argument', 'premises', 'conclusion', 'validity', 'strength']
      },
      {
        name: 'Bias Detection & Perspective',
        description: 'Identifying biases and understanding multiple perspectives',
        realWorldContext: 'Understanding news coverage, analyzing social issues, empathy building',
        allowedResources: ['internet', 'any'],
        complexity: 'intermediate',
        keywords: ['bias', 'perspective', 'framing', 'objectivity']
      }
    ],
    learningObjectives: [
      'Analyze and evaluate arguments',
      'Detect various types of bias',
      'Consider multiple perspectives',
      'Construct stronger arguments'
    ],
    prerequisites: [
      { grade: 'GRADE_7', subTopic: 'Fact vs Opinion' }
    ],
    difficultyRange: { min: 20, max: 40 },
    estimatedHours: 15,
    bloomLevels: ['analyze', 'evaluate'],
    realWorldApplications: [
      'Evaluating political arguments',
      'Understanding media bias',
      'Making informed voting decisions',
      'Constructing persuasive arguments'
    ],
    commonMisconceptions: [
      'Thinking bias always means dishonesty',
      'Believing "both sides" are always equally valid',
      'Confusing perspective with relativism'
    ]
  },
  {
    grade: 'GRADE_11',
    topicName: 'Critical Thinking & Evaluation',
    subTopics: [
      {
        name: 'Meta-Analysis & Synthesis',
        description: 'Combining insights from multiple sources to form comprehensive understanding',
        realWorldContext: 'Research papers, policy analysis, comprehensive decision-making',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['synthesis', 'integration', 'meta-analysis', 'comprehensive']
      },
      {
        name: 'Evaluating Statistical Claims',
        description: 'Critically assessing statistical evidence and data-driven claims',
        realWorldContext: 'Understanding research findings, evaluating studies, data literacy',
        allowedResources: ['internet', 'AI tools', 'calculator', 'any'],
        complexity: 'advanced',
        keywords: ['statistics', 'data', 'correlation', 'causation', 'sample']
      }
    ],
    learningObjectives: [
      'Synthesize information from multiple sources',
      'Evaluate statistical claims critically',
      'Identify methodological flaws',
      'Make evidence-based conclusions'
    ],
    prerequisites: [
      { grade: 'GRADE_9', subTopic: 'Argument Analysis' }
    ],
    difficultyRange: { min: 35, max: 55 },
    estimatedHours: 18,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Research and academia',
      'Policy evaluation',
      'Data-driven decision making',
      'Scientific literacy'
    ],
    commonMisconceptions: [
      'Trusting all statistical claims',
      'Missing confounding variables',
      'Not considering sample bias'
    ]
  }
];

const analyticalProblemSolvingMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Analytical Problem Solving',
    subTopics: [
      {
        name: 'Problem Understanding',
        description: 'Understanding what the problem is really asking',
        realWorldContext: 'Reading word problems, understanding instructions, clarifying tasks',
        allowedResources: ['notes', 'paper'],
        complexity: 'basic',
        keywords: ['understand', 'clarify', 'restate', 'identify']
      },
      {
        name: 'Solution Planning',
        description: 'Planning steps before jumping to solutions',
        realWorldContext: 'Planning homework approach, organizing tasks, strategy games',
        allowedResources: ['notes', 'paper', 'calculator'],
        complexity: 'basic',
        keywords: ['plan', 'strategy', 'steps', 'approach']
      }
    ],
    learningObjectives: [
      'Understand problems before solving',
      'Plan solution approaches',
      'Break problems into steps',
      'Verify solutions make sense'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 10,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Solving homework problems',
      'Planning daily tasks',
      'Understanding instructions',
      'Strategy games'
    ],
    commonMisconceptions: [
      'Jumping to solutions without understanding',
      'Not checking if answer makes sense',
      'Giving up too quickly'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Analytical Problem Solving',
    subTopics: [
      {
        name: 'Root Cause Analysis',
        description: 'Identifying underlying causes rather than symptoms',
        realWorldContext: 'Troubleshooting tech issues, understanding failures, fixing recurring problems',
        allowedResources: ['internet', 'notes', 'diagrams'],
        complexity: 'intermediate',
        keywords: ['root cause', '5 whys', 'underlying', 'symptom']
      },
      {
        name: 'Systematic Problem Solving',
        description: 'Using structured approaches to solve complex problems',
        realWorldContext: 'Scientific method, debugging code, troubleshooting',
        allowedResources: ['internet', 'calculator', 'notes'],
        complexity: 'intermediate',
        keywords: ['systematic', 'structured', 'method', 'process']
      }
    ],
    learningObjectives: [
      'Identify root causes of problems',
      'Apply systematic problem-solving methods',
      'Avoid treating symptoms instead of causes',
      'Use structured approaches effectively'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Solution Planning' }
    ],
    difficultyRange: { min: 15, max: 35 },
    estimatedHours: 15,
    bloomLevels: ['analyze', 'apply'],
    realWorldApplications: [
      'Debugging code and technical issues',
      'Solving recurring problems',
      'Scientific investigation',
      'Process improvement'
    ],
    commonMisconceptions: [
      'Treating symptoms as causes',
      'Stopping at first explanation',
      'Not validating hypotheses'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Analytical Problem Solving',
    subTopics: [
      {
        name: 'Complex Problem Analysis',
        description: 'Analyzing multi-faceted problems with interdependencies',
        realWorldContext: 'Business problems, social issues, technical challenges',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['complexity', 'interdependency', 'system', 'holistic']
      },
      {
        name: 'Creative Problem Solving',
        description: 'Generating innovative solutions to challenging problems',
        realWorldContext: 'Innovation, entrepreneurship, overcoming constraints',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['creativity', 'innovation', 'lateral thinking', 'ideation']
      }
    ],
    learningObjectives: [
      'Analyze complex interconnected problems',
      'Generate creative solutions',
      'Think laterally and innovatively',
      'Evaluate solution effectiveness'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Systematic Problem Solving' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 18,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Business strategy',
      'Product innovation',
      'Social problem solving',
      'Entrepreneurship'
    ],
    commonMisconceptions: [
      'Thinking linearly in complex systems',
      'Missing second-order effects',
      'Applying familiar solutions to novel problems'
    ]
  }
];

const ethicalDecisionMakingMatrix = [
  {
    grade: 'GRADE_8',
    topicName: 'Ethical Decision Making',
    subTopics: [
      {
        name: 'Stakeholder Identification',
        description: 'Identifying who is affected by decisions',
        realWorldContext: 'Understanding impact of choices, considering others, empathy',
        allowedResources: ['notes', 'internet'],
        complexity: 'intermediate',
        keywords: ['stakeholder', 'impact', 'affected', 'consequences']
      },
      {
        name: 'Values Clarification',
        description: 'Understanding different ethical values and perspectives',
        realWorldContext: 'Resolving conflicts, understanding different viewpoints, moral reasoning',
        allowedResources: ['notes', 'internet'],
        complexity: 'intermediate',
        keywords: ['values', 'ethics', 'morals', 'principles']
      }
    ],
    learningObjectives: [
      'Identify stakeholders in decisions',
      'Understand different ethical perspectives',
      'Consider consequences of actions',
      'Make values-based decisions'
    ],
    prerequisites: [],
    difficultyRange: { min: 20, max: 35 },
    estimatedHours: 12,
    bloomLevels: ['understand', 'analyze'],
    realWorldApplications: [
      'Making ethical choices',
      'Understanding social responsibility',
      'Resolving moral dilemmas',
      'Leadership decisions'
    ],
    commonMisconceptions: [
      'Thinking ethics is just "common sense"',
      'Missing indirect stakeholders',
      'Not considering long-term consequences'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Ethical Decision Making',
    subTopics: [
      {
        name: 'Ethical Frameworks',
        description: 'Understanding different ethical reasoning approaches',
        realWorldContext: 'Policy decisions, business ethics, professional conduct',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['consequentialism', 'deontology', 'virtue ethics', 'framework']
      },
      {
        name: 'Dilemma Resolution',
        description: 'Resolving situations where values conflict',
        realWorldContext: 'Trade-offs between competing goods, real-world ethical challenges',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['dilemma', 'trade-off', 'conflict', 'resolution']
      }
    ],
    learningObjectives: [
      'Apply ethical frameworks to decisions',
      'Resolve ethical dilemmas systematically',
      'Balance competing values',
      'Justify ethical decisions'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Stakeholder Identification' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 15,
    bloomLevels: ['analyze', 'evaluate'],
    realWorldApplications: [
      'Business ethics',
      'Medical ethics',
      'Technology ethics (AI, privacy)',
      'Leadership decisions'
    ],
    commonMisconceptions: [
      'Thinking there\'s always one right answer',
      'Applying one framework to all situations',
      'Not considering cultural context'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'Ethical Decision Making',
    subTopics: [
      {
        name: 'Complex Ethical Analysis',
        description: 'Analyzing multi-layered ethical situations with systemic implications',
        realWorldContext: 'Policy analysis, corporate responsibility, societal impact',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['systemic', 'policy', 'responsibility', 'justice']
      },
      {
        name: 'Ethical Leadership',
        description: 'Making and defending ethical decisions as a leader',
        realWorldContext: 'Organizational leadership, social responsibility, advocacy',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['leadership', 'responsibility', 'advocacy', 'integrity']
      }
    ],
    learningObjectives: [
      'Analyze complex ethical situations',
      'Consider systemic and long-term impacts',
      'Make and defend ethical decisions under pressure',
      'Lead with ethical integrity'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Ethical Frameworks' }
    ],
    difficultyRange: { min: 40, max: 60 },
    estimatedHours: 18,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Corporate governance',
      'Public policy',
      'Technology ethics and AI',
      'Social entrepreneurship'
    ],
    commonMisconceptions: [
      'Separating ethics from business/tech',
      'Not considering power dynamics',
      'Ignoring systemic justice issues'
    ]
  }
];

const problemDecompositionMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Problem Decomposition',
    subTopics: [
      {
        name: 'Identifying Problem Parts',
        description: 'Breaking a problem into clear, separate pieces',
        realWorldContext: 'Organizing school projects, cleaning a messy room, planning a day',
        allowedResources: ['paper', 'notes', 'diagrams'],
        complexity: 'basic',
        keywords: ['parts', 'pieces', 'breakdown', 'chunks']
      },
      {
        name: 'Simple Task Breakdown',
        description: 'Breaking tasks into step-by-step actions',
        realWorldContext: 'Following recipes, homework planning, daily routines',
        allowedResources: ['paper', 'notes'],
        complexity: 'basic',
        keywords: ['steps', 'tasks', 'sequence', 'order']
      },
      {
        name: 'Finding Sub-Problems',
        description: 'Recognizing smaller problems within a larger problem',
        realWorldContext: 'Planning events, organizing group work, solving puzzles',
        allowedResources: ['paper', 'notes', 'examples'],
        complexity: 'basic',
        keywords: ['sub-problem', 'smaller', 'divide', 'separate']
      }
    ],
    learningObjectives: [
      'Break problems into smaller parts',
      'Identify distinct components of a task',
      'Create step-by-step plans',
      'Recognize dependencies between parts'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 10,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Planning school projects',
      'Breaking down homework assignments',
      'Organizing personal tasks',
      'Simplifying complex instructions'
    ],
    commonMisconceptions: [
      'Thinking every problem needs complex breakdown',
      'Making too many tiny pieces (over-decomposing)',
      'Not checking if pieces cover the whole problem'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Problem Decomposition',
    subTopics: [
      {
        name: 'Hierarchical Decomposition',
        description: 'Breaking problems into multiple levels (main parts, sub-parts, details)',
        realWorldContext: 'Planning complex projects, organizing information, structuring essays',
        allowedResources: ['paper', 'diagrams', 'notes', 'internet'],
        complexity: 'intermediate',
        keywords: ['hierarchy', 'levels', 'tree', 'structure']
      },
      {
        name: 'Identifying Dependencies',
        description: 'Understanding which parts must be done before others',
        realWorldContext: 'Project planning, workflow design, scheduling tasks',
        allowedResources: ['paper', 'diagrams', 'notes'],
        complexity: 'intermediate',
        keywords: ['dependency', 'prerequisite', 'order', 'sequence']
      },
      {
        name: 'Modular Thinking',
        description: 'Creating independent modules that can be solved separately',
        realWorldContext: 'Software design, team project division, parallel work',
        allowedResources: ['paper', 'diagrams', 'internet'],
        complexity: 'intermediate',
        keywords: ['module', 'independent', 'parallel', 'separation']
      }
    ],
    learningObjectives: [
      'Create hierarchical problem structures',
      'Identify and manage dependencies',
      'Design modular solutions',
      'Parallelize independent work'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Finding Sub-Problems' }
    ],
    difficultyRange: { min: 15, max: 35 },
    estimatedHours: 15,
    bloomLevels: ['analyze', 'apply'],
    realWorldApplications: [
      'Managing multi-week projects',
      'Coordinating team work',
      'Software development',
      'Event planning'
    ],
    commonMisconceptions: [
      'Ignoring dependencies between parts',
      'Over-coupling modules',
      'Not considering parallel execution'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Problem Decomposition',
    subTopics: [
      {
        name: 'Top-Down vs Bottom-Up Decomposition',
        description: 'Choosing the right decomposition strategy for different problems',
        realWorldContext: 'System design, research planning, strategic thinking',
        allowedResources: ['internet', 'AI tools', 'diagrams', 'any'],
        complexity: 'advanced',
        keywords: ['top-down', 'bottom-up', 'strategy', 'approach']
      },
      {
        name: 'Abstraction Layers',
        description: 'Creating levels of detail that hide complexity',
        realWorldContext: 'Software architecture, system design, information organization',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['abstraction', 'layers', 'hiding', 'interface']
      },
      {
        name: 'Interface Design Between Components',
        description: 'Defining how decomposed parts communicate and interact',
        realWorldContext: 'API design, team coordination, module integration',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['interface', 'contract', 'communication', 'integration']
      }
    ],
    learningObjectives: [
      'Choose appropriate decomposition strategies',
      'Design abstraction layers',
      'Create clean interfaces between components',
      'Balance detail and complexity'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Modular Thinking' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 20,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Software architecture',
      'Product design',
      'Research planning',
      'System engineering'
    ],
    commonMisconceptions: [
      'Always using the same decomposition approach',
      'Creating too many abstraction layers',
      'Tight coupling between modules'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'Problem Decomposition',
    subTopics: [
      {
        name: 'Complex System Decomposition',
        description: 'Breaking down systems with multiple interacting components',
        realWorldContext: 'Enterprise systems, complex applications, large-scale projects',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['complexity', 'systems', 'interactions', 'scale']
      },
      {
        name: 'Decomposition Under Uncertainty',
        description: 'Breaking down problems when requirements are unclear or changing',
        realWorldContext: 'Agile development, startup projects, research',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['uncertainty', 'agile', 'iterative', 'adaptive']
      },
      {
        name: 'Optimization-Aware Decomposition',
        description: 'Decomposing while considering performance and resource constraints',
        realWorldContext: 'Performance-critical systems, distributed computing, resource planning',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['optimization', 'performance', 'distributed', 'scalability']
      }
    ],
    learningObjectives: [
      'Decompose complex systems effectively',
      'Handle uncertainty in decomposition',
      'Optimize decomposition for performance',
      'Balance flexibility and structure'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Abstraction Layers' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 25,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Large-scale software projects',
      'System architecture',
      'Distributed systems',
      'Complex product development'
    ],
    commonMisconceptions: [
      'Over-planning before starting',
      'Not adapting decomposition as requirements change',
      'Ignoring performance implications'
    ]
  }
];

const abstractionGeneralizationMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Abstraction & Generalization',
    subTopics: [
      {
        name: 'Recognizing Similar Problems',
        description: 'Seeing when different problems use the same solution approach',
        realWorldContext: 'Applying math tricks to different problems, reusing study strategies',
        allowedResources: ['notes', 'examples'],
        complexity: 'basic',
        keywords: ['similar', 'same', 'pattern', 'reuse']
      },
      {
        name: 'Extracting Simple Rules',
        description: 'Finding the basic rule from specific examples',
        realWorldContext: 'Understanding game rules from watching, learning from examples',
        allowedResources: ['notes', 'examples', 'paper'],
        complexity: 'basic',
        keywords: ['rule', 'principle', 'general', 'extract']
      },
      {
        name: 'Applying Known Solutions',
        description: 'Using solutions from one problem to solve similar new problems',
        realWorldContext: 'Transferring skills between subjects, adapting recipes',
        allowedResources: ['notes', 'examples'],
        complexity: 'basic',
        keywords: ['apply', 'transfer', 'adapt', 'reuse']
      }
    ],
    learningObjectives: [
      'Recognize when problems are fundamentally similar',
      'Extract basic rules from examples',
      'Apply known solutions to new contexts',
      'Understand that solutions can transfer'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 12,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Learning new subjects faster',
      'Applying study strategies across classes',
      'Adapting solutions to new situations',
      'Recognizing transferable skills'
    ],
    commonMisconceptions: [
      'Thinking every problem is completely unique',
      'Not seeing connections between subjects',
      'Memorizing instead of understanding patterns'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Abstraction & Generalization',
    subTopics: [
      {
        name: 'Identifying Core Concepts',
        description: 'Separating essential ideas from specific details',
        realWorldContext: 'Understanding main ideas in reading, extracting key principles',
        allowedResources: ['notes', 'internet', 'diagrams'],
        complexity: 'intermediate',
        keywords: ['core', 'essential', 'key', 'fundamental']
      },
      {
        name: 'Creating General Algorithms',
        description: 'Designing step-by-step solutions that work for many cases',
        realWorldContext: 'Writing reusable code, creating standard procedures',
        allowedResources: ['notes', 'internet', 'examples'],
        complexity: 'intermediate',
        keywords: ['algorithm', 'procedure', 'general', 'reusable']
      },
      {
        name: 'Pattern to Principle',
        description: 'Converting observed patterns into general principles',
        realWorldContext: 'Understanding scientific principles, deriving formulas',
        allowedResources: ['notes', 'internet', 'calculator'],
        complexity: 'intermediate',
        keywords: ['pattern', 'principle', 'generalize', 'derive']
      }
    ],
    learningObjectives: [
      'Identify essential vs incidental features',
      'Create general procedures from specific examples',
      'Derive principles from patterns',
      'Think in terms of abstractions'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Extracting Simple Rules' }
    ],
    difficultyRange: { min: 15, max: 35 },
    estimatedHours: 18,
    bloomLevels: ['analyze', 'apply', 'create'],
    realWorldApplications: [
      'Writing reusable code',
      'Understanding scientific principles',
      'Creating standard procedures',
      'Problem-solving frameworks'
    ],
    commonMisconceptions: [
      'Abstracting too early without enough examples',
      'Losing important details in abstraction',
      'Creating abstractions that are too specific'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Abstraction & Generalization',
    subTopics: [
      {
        name: 'Designing Abstractions',
        description: 'Creating powerful abstractions that hide complexity',
        realWorldContext: 'Software design patterns, theoretical frameworks, model building',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['design', 'abstraction', 'encapsulation', 'interface']
      },
      {
        name: 'Cross-Domain Transfer',
        description: 'Applying concepts from one domain to completely different areas',
        realWorldContext: 'Using math in economics, applying CS in biology, interdisciplinary thinking',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['transfer', 'cross-domain', 'interdisciplinary', 'analogy']
      },
      {
        name: 'Meta-Patterns',
        description: 'Recognizing patterns in how patterns work',
        realWorldContext: 'Understanding design patterns, learning strategies, problem-solving frameworks',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'advanced',
        keywords: ['meta', 'higher-order', 'framework', 'strategy']
      }
    ],
    learningObjectives: [
      'Design effective abstractions',
      'Transfer knowledge across domains',
      'Recognize meta-patterns',
      'Build theoretical frameworks'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Creating General Algorithms' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 22,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Software architecture',
      'Research methodology',
      'Interdisciplinary work',
      'Innovation and invention'
    ],
    commonMisconceptions: [
      'Thinking abstractions are always better',
      'Not validating abstractions work across contexts',
      'Creating abstractions too early'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'Abstraction & Generalization',
    subTopics: [
      {
        name: 'Theoretical Framework Construction',
        description: 'Building comprehensive theoretical frameworks from observations',
        realWorldContext: 'Academic research, creating models, theory development',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['theory', 'framework', 'model', 'formalization']
      },
      {
        name: 'Teaching Through Abstraction',
        description: 'Explaining complex ideas by finding the right level of abstraction',
        realWorldContext: 'Teaching, writing technical documentation, communicating expertise',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['teaching', 'communication', 'explanation', 'simplification']
      },
      {
        name: 'Abstraction Critique',
        description: 'Evaluating when abstractions help vs when they hide important details',
        realWorldContext: 'Code review, design evaluation, critical analysis',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['critique', 'evaluation', 'leaky abstraction', 'trade-off']
      }
    ],
    learningObjectives: [
      'Build theoretical frameworks',
      'Teach through appropriate abstraction',
      'Evaluate abstraction quality',
      'Know when to abstract and when to be concrete'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Designing Abstractions' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 25,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Research and theory development',
      'Advanced software architecture',
      'Teaching and mentoring',
      'Innovation leadership'
    ],
    commonMisconceptions: [
      'Believing all good solutions must be highly abstract',
      'Not considering audience when choosing abstraction level',
      'Missing when abstractions leak and fail'
    ]
  }
];

const structuredCommunicationMatrix = [
  {
    grade: 'GRADE_6',
    topicName: 'Structured Communication',
    subTopics: [
      {
        name: 'Step-by-Step Explanation',
        description: 'Explaining solutions in clear, ordered steps (First... Then... Finally...)',
        realWorldContext: 'Showing math work, explaining how you solved a problem, giving directions',
        allowedResources: ['notes', 'paper'],
        complexity: 'basic',
        keywords: ['steps', 'order', 'sequence', 'explain']
      },
      {
        name: 'Clear Problem Statement',
        description: 'Describing what the problem is asking in your own words',
        realWorldContext: 'Understanding homework questions, clarifying what needs to be done',
        allowedResources: ['notes', 'paper'],
        complexity: 'basic',
        keywords: ['problem', 'question', 'what', 'goal']
      },
      {
        name: 'Simple Reasoning',
        description: 'Explaining "why" you chose your solution approach',
        realWorldContext: 'Showing your thinking, justifying answers, defending choices',
        allowedResources: ['notes', 'examples'],
        complexity: 'basic',
        keywords: ['why', 'because', 'reason', 'justify']
      }
    ],
    learningObjectives: [
      'Explain solutions in logical order',
      'State problems clearly',
      'Give reasons for choices',
      'Use clear, simple language'
    ],
    prerequisites: [],
    difficultyRange: { min: 1, max: 15 },
    estimatedHours: 10,
    bloomLevels: ['understand', 'apply'],
    realWorldApplications: [
      'Explaining homework answers',
      'Giving clear directions',
      'Presenting to class',
      'Writing clear emails'
    ],
    commonMisconceptions: [
      'Jumping to the answer without explanation',
      'Using vague words like "stuff" or "things"',
      'Not showing intermediate steps'
    ]
  },
  {
    grade: 'GRADE_8',
    topicName: 'Structured Communication',
    subTopics: [
      {
        name: 'Structured Problem-Solving Narrative',
        description: 'Presenting problem, approach, solution, and validation in order',
        realWorldContext: 'Lab reports, project presentations, technical writing',
        allowedResources: ['notes', 'templates', 'examples', 'internet'],
        complexity: 'intermediate',
        keywords: ['problem', 'approach', 'solution', 'validation']
      },
      {
        name: 'Audience-Aware Communication',
        description: 'Adjusting explanation detail based on who you\'re talking to',
        realWorldContext: 'Explaining to teachers vs peers, technical vs non-technical audience',
        allowedResources: ['notes', 'internet'],
        complexity: 'intermediate',
        keywords: ['audience', 'adapt', 'context', 'appropriate']
      },
      {
        name: 'Visual Communication',
        description: 'Using diagrams, charts, and visuals to support explanations',
        realWorldContext: 'Creating presentations, drawing diagrams, visualizing data',
        allowedResources: ['drawing tools', 'internet', 'templates'],
        complexity: 'intermediate',
        keywords: ['diagram', 'chart', 'visual', 'illustration']
      }
    ],
    learningObjectives: [
      'Present solutions in standard structure',
      'Adapt communication to audience',
      'Support explanations with visuals',
      'Write clear technical explanations'
    ],
    prerequisites: [
      { grade: 'GRADE_6', subTopic: 'Step-by-Step Explanation' }
    ],
    difficultyRange: { min: 15, max: 35 },
    estimatedHours: 15,
    bloomLevels: ['apply', 'analyze'],
    realWorldApplications: [
      'Project presentations',
      'Lab reports',
      'Technical writing',
      'Team communication'
    ],
    commonMisconceptions: [
      'Using same explanation for all audiences',
      'Over-relying on visuals without explanation',
      'Skipping the "why" behind solutions'
    ]
  },
  {
    grade: 'GRADE_10',
    topicName: 'Structured Communication',
    subTopics: [
      {
        name: 'Technical Presentation',
        description: 'Presenting complex technical solutions clearly and confidently',
        realWorldContext: 'Interview presentations, project defenses, conference talks',
        allowedResources: ['internet', 'AI tools', 'presentation software', 'any'],
        complexity: 'advanced',
        keywords: ['presentation', 'technical', 'public speaking', 'slides']
      },
      {
        name: 'Handling Questions & Pushback',
        description: 'Responding to questions and defending decisions gracefully',
        realWorldContext: 'Interviews, Q&A sessions, debates, design reviews',
        allowedResources: ['notes', 'internet'],
        complexity: 'advanced',
        keywords: ['questions', 'defend', 'clarify', 'respond']
      },
      {
        name: 'Written Technical Communication',
        description: 'Writing clear technical documentation and reports',
        realWorldContext: 'Code documentation, research papers, technical blogs',
        allowedResources: ['internet', 'AI tools', 'templates', 'any'],
        complexity: 'advanced',
        keywords: ['documentation', 'writing', 'technical', 'clear']
      }
    ],
    learningObjectives: [
      'Present technical topics to varied audiences',
      'Handle questions and criticism constructively',
      'Write clear technical documentation',
      'Communicate under pressure'
    ],
    prerequisites: [
      { grade: 'GRADE_8', subTopic: 'Audience-Aware Communication' }
    ],
    difficultyRange: { min: 30, max: 50 },
    estimatedHours: 20,
    bloomLevels: ['analyze', 'evaluate', 'create'],
    realWorldApplications: [
      'Job interviews',
      'Conference presentations',
      'Technical writing',
      'Design reviews'
    ],
    commonMisconceptions: [
      'Thinking technical means complex language',
      'Getting defensive when questioned',
      'Not practicing presentations beforehand'
    ]
  },
  {
    grade: 'GRADE_12',
    topicName: 'Structured Communication',
    subTopics: [
      {
        name: 'Executive Communication',
        description: 'Communicating complex ideas to non-technical decision-makers',
        realWorldContext: 'Pitching to executives, convincing stakeholders, leadership communication',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['executive', 'stakeholder', 'persuasion', 'summary']
      },
      {
        name: 'Storytelling with Data',
        description: 'Creating compelling narratives from technical data and analysis',
        realWorldContext: 'Data presentations, research talks, business cases',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['story', 'narrative', 'data', 'visualization']
      },
      {
        name: 'Teaching & Mentoring Communication',
        description: 'Explaining complex topics to help others learn effectively',
        realWorldContext: 'Mentoring juniors, teaching, creating tutorials',
        allowedResources: ['internet', 'AI tools', 'any'],
        complexity: 'expert',
        keywords: ['teaching', 'mentoring', 'pedagogy', 'learning']
      }
    ],
    learningObjectives: [
      'Communicate technical ideas to executives',
      'Tell compelling stories with data',
      'Teach and mentor effectively',
      'Influence and persuade stakeholders'
    ],
    prerequisites: [
      { grade: 'GRADE_10', subTopic: 'Technical Presentation' }
    ],
    difficultyRange: { min: 45, max: 60 },
    estimatedHours: 25,
    bloomLevels: ['evaluate', 'create'],
    realWorldApplications: [
      'Leadership roles',
      'Startup pitches',
      'Executive presentations',
      'Mentoring and teaching'
    ],
    commonMisconceptions: [
      'Dumbing down vs simplifying appropriately',
      'Overloading executives with technical details',
      'Not tailoring message to business value'
    ]
  }
];

// Collection of all skill matrices
const allSkillMatrices = {
  'Logical Reasoning': logicalReasoningMatrix,
  'Pattern Recognition': patternRecognitionMatrix,
  'Resource Optimization': resourceOptimizationMatrix,
  'System Design & Architecture': systemDesignMatrix,
  'Critical Thinking & Evaluation': criticalThinkingMatrix,
  'Analytical Problem Solving': analyticalProblemSolvingMatrix,
  'Ethical Decision Making': ethicalDecisionMakingMatrix,
  'Problem Decomposition': problemDecompositionMatrix,
  'Abstraction & Generalization': abstractionGeneralizationMatrix,
  'Structured Communication': structuredCommunicationMatrix,
};

async function seedSkillMatrix() {
  try {
    console.log('🌱 Starting Cognitive Skills Seeder...');
    console.log('🧠 Focus: Practical thinking abilities, not memorization\n');

    let topicsCreated = 0;
    let topicsSkipped = 0;
    let matricesCreated = 0;
    let matricesSkipped = 0;

    // Create topics
    for (const topicData of topicsData) {
      const existing = await Topic.findOne({ slug: topicData.slug });
      
      if (existing) {
        console.log(`⏭️  Topic "${topicData.name}" already exists`);
        topicsSkipped++;
        
        // Use existing topic for skill matrices
        const skillMatrix = allSkillMatrices[topicData.name];
        if (skillMatrix) {
          for (const entry of skillMatrix) {
            const entryGradeCode = toGradeCode(entry.grade || entry.gradeCode);
            const existingMatrix = await SkillMatrix.findOne({
              topicId: existing.id,
              gradeCode: entryGradeCode
            });

            if (existingMatrix) {
              console.log(`   ⏭️  ${entryGradeCode} matrix exists`);
              matricesSkipped++;
            } else {
              await SkillMatrix.create({
                topicId: existing.id,
                gradeCode: entryGradeCode,
                subTopics: entry.subTopics,
                learningObjectives: entry.learningObjectives,
                prerequisites: mapPrerequisites(entry.prerequisites),
                difficultyRange: entry.difficultyRange,
                boards: [],
                estimatedHours: entry.estimatedHours,
                bloomLevels: entry.bloomLevels,
                realWorldApplications: entry.realWorldApplications,
                commonMisconceptions: entry.commonMisconceptions,
                isActive: true,
                metadata: {}
              }).fetch();
              
              console.log(`   ✅ ${entryGradeCode} - ${entry.subTopics.length} sub-skills`);
              matricesCreated++;
            }
          }
        }
        console.log('');
        continue;
      }

      // Create topic
      const topic = await Topic.create({
        name: topicData.name,
        slug: topicData.slug,
        description: topicData.description,
        domain: topicData.domain,
        isActive: true,
        difficultyRange: topicData.difficultyRange,
        gradeRange: mapGradeRange(topicData.gradeRange),
        icon: topicData.icon,
        color: topicData.color,
        displayOrder: topicsCreated,
        tags: topicData.domain,
        relatedTopics: [],
        prerequisites: [],
        metadata: {
          focusArea: 'cognitive-skills',
          isTransferable: true
        }
      }).fetch();

      console.log(`✅ Created topic: ${topic.name}`);
      console.log(`   ${topic.icon} ${topic.description.substring(0, 80)}...`);
      topicsCreated++;

      // Create skill matrices for this topic
      const skillMatrix = allSkillMatrices[topicData.name];
      if (skillMatrix) {
        for (const entry of skillMatrix) {
          const entryGradeCode = toGradeCode(entry.grade || entry.gradeCode);
          await SkillMatrix.create({
            topicId: topic.id,
            gradeCode: entryGradeCode,
            subTopics: entry.subTopics,
            learningObjectives: entry.learningObjectives,
            prerequisites: mapPrerequisites(entry.prerequisites),
            difficultyRange: entry.difficultyRange,
            boards: [],
            estimatedHours: entry.estimatedHours,
            bloomLevels: entry.bloomLevels,
            realWorldApplications: entry.realWorldApplications,
            commonMisconceptions: entry.commonMisconceptions,
            isActive: true,
            metadata: {}
          }).fetch();

          console.log(`   📊 ${entryGradeCode}: ${entry.subTopics.length} skills (${entry.estimatedHours}h)`);
          entry.subTopics.forEach(skill => {
            console.log(`      • ${skill.name} [${skill.complexity}]`);
          });
          matricesCreated++;
        }
      }
      console.log('');
    }

    console.log('='.repeat(70));
    console.log('✨ Cognitive Skills Seeding Complete!');
    console.log(`📚 Topics: ${topicsCreated} created, ${topicsSkipped} skipped`);
    console.log(`📊 Skill Matrices: ${matricesCreated} created, ${matricesSkipped} skipped`);
    console.log(`🎯 Total Cognitive Skills: ${Object.values(allSkillMatrices).flat().reduce((sum, m) => sum + m.subTopics.length, 0)}`);
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('❌ Error seeding cognitive skills:', error);
    throw error;
  }
}

// Export for use in run-all-seeders
module.exports = seedSkillMatrix;

// Allow running independently
if (require.main === module) {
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

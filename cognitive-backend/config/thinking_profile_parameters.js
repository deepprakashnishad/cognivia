/**
 * Standard Thinking Profile Parameters
 * 
 * Defines the cognitive parameters assessed during thinking profile analysis.
 * These parameters are evidence-based and only included in assessment if observable
 * in the student's response.
 * 
 * Universal Scale (1-5):
 * 1 = Not Demonstrated
 * 2 = Emerging (basic attempt)
 * 3 = Developing (inconsistent application)
 * 4 = Proficient (consistent, effective)
 * 5 = Advanced (exceptional, nuanced)
 */

module.exports = {
  // Universal scale definition
  scale: {
    1: { label: 'Not Demonstrated', description: 'No evidence of this cognitive skill' },
    2: { label: 'Emerging', description: 'Basic attempt, minimal application' },
    3: { label: 'Developing', description: 'Inconsistent or partial application' },
    4: { label: 'Proficient', description: 'Consistent and effective application' },
    5: { label: 'Advanced', description: 'Exceptional, nuanced, or sophisticated application' }
  },

  // Standard cognitive parameters
  parameters: {
    problem_decomposition: {
      name: 'Problem Decomposition',
      description: 'Breaking complex problems into manageable parts',
      category: 'analytical'
    },
    assumption_identification: {
      name: 'Assumption Identification',
      description: 'Recognizing and questioning underlying assumptions',
      category: 'critical_thinking'
    },
    edge_case_awareness: {
      name: 'Edge Case Awareness',
      description: 'Considering boundary conditions and exceptions',
      category: 'analytical'
    },
    clarification_seeking: {
      name: 'Clarification Seeking',
      description: 'Asking relevant questions before solving',
      category: 'metacognitive'
    },
    structured_approach: {
      name: 'Structured Approach',
      description: 'Logical, organized problem-solving method',
      category: 'methodological'
    },
    pattern_recognition: {
      name: 'Pattern Recognition',
      description: 'Identifying similarities to known problems',
      category: 'analytical'
    },
    metacognition: {
      name: 'Metacognition',
      description: 'Awareness of own thinking process',
      category: 'metacognitive'
    },
    self_correction: {
      name: 'Self-Correction',
      description: 'Catching and fixing own mistakes',
      category: 'metacognitive'
    },
    tradeoff_analysis: {
      name: 'Tradeoff Analysis',
      description: 'Weighing pros and cons of different approaches',
      category: 'critical_thinking'
    },
    constraint_management: {
      name: 'Constraint Management',
      description: 'Working effectively within given limitations',
      category: 'methodological'
    },
    creative_thinking: {
      name: 'Creative Thinking',
      description: 'Novel or unconventional approaches',
      category: 'creative'
    },
    iterative_refinement: {
      name: 'Iterative Refinement',
      description: 'Improving solution through multiple passes',
      category: 'methodological'
    }
  },

  // Standard reason codes for efficient documentation
  reasonCodes: {
    DEMONSTRATED_CLEARLY: {
      code: 'DEMONSTRATED_CLEARLY',
      description: 'Explicit evidence present in response'
    },
    INFERRED_FROM_APPROACH: {
      code: 'INFERRED_FROM_APPROACH',
      description: 'Implicit in methodology or solution path'
    },
    INCOMPLETE_APPLICATION: {
      code: 'INCOMPLETE_APPLICATION',
      description: 'Started but did not follow through completely'
    },
    ABSENT_WHEN_NEEDED: {
      code: 'ABSENT_WHEN_NEEDED',
      description: 'Should have been applied in this context but was not'
    },
    EXCEPTIONAL_EXECUTION: {
      code: 'EXCEPTIONAL_EXECUTION',
      description: 'Applied at a level above expected proficiency'
    }
  },

  // Parameter categories for grouping and analysis
  categories: {
    analytical: {
      name: 'Analytical Thinking',
      description: 'Breaking down and examining problems systematically'
    },
    critical_thinking: {
      name: 'Critical Thinking',
      description: 'Evaluating assumptions, tradeoffs, and implications'
    },
    metacognitive: {
      name: 'Metacognitive Skills',
      description: 'Awareness and management of own thinking process'
    },
    methodological: {
      name: 'Methodological Approach',
      description: 'Systematic and structured problem-solving methods'
    },
    creative: {
      name: 'Creative Thinking',
      description: 'Innovative and novel approaches to problems'
    }
  },

  /**
   * Helper function to get parameter list for AI prompts
   */
  getParameterPromptText() {
    const params = Object.entries(this.parameters).map(([key, value]) => {
      return `- ${key}: ${value.description}`;
    }).join('\n');

    return `Standard Cognitive Parameters:\n${params}`;
  },

  /**
   * Helper function to get scale description for AI prompts
   */
  getScalePromptText() {
    const scaleDesc = Object.entries(this.scale).map(([score, details]) => {
      return `${score} = ${details.label}: ${details.description}`;
    }).join('\n');

    return `Universal Scale (1-5):\n${scaleDesc}`;
  },

  /**
   * Helper function to get reason codes for AI prompts
   */
  getReasonCodesPromptText() {
    const codes = Object.values(this.reasonCodes).map(code => {
      return `- ${code.code}: ${code.description}`;
    }).join('\n');

    return `Standard Reason Codes:\n${codes}`;
  },

  /**
   * Validate a thinking profile assessment object
   */
  validateAssessment(assessment) {
    const errors = [];
    
    for (const [paramKey, paramData] of Object.entries(assessment)) {
      // Check if parameter is valid
      if (!this.parameters[paramKey]) {
        errors.push(`Unknown parameter: ${paramKey}`);
        continue;
      }

      // Check if score is in valid range
      if (!paramData.score || paramData.score < 1 || paramData.score > 5) {
        errors.push(`Invalid score for ${paramKey}: must be 1-5`);
      }

      // Check if evidence is provided
      if (!paramData.evidence || typeof paramData.evidence !== 'string') {
        errors.push(`Missing or invalid evidence for ${paramKey}`);
      }

      // Check if reason is provided (code or explanation)
      if (!paramData.reason_code || typeof paramData.reason_code !== 'string') {
        errors.push(`Missing reason_code for ${paramKey}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
};

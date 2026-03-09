module.exports = {

  tableName: 'learning_paths',

  attributes: {

    name: {
      type: 'string',
      required: true,
      description: 'Display name of the learning path'
    },

    subject: {
      type: 'string',
      required: true,
      description: 'Subject for which this path applies (Math, Physics, JavaScript, AI etc)'
    },

    grade: {
      type: 'string',
      required: true,
      description: 'Grade code from GRADES constant (e.g., GRADE_6)'
    },

    stage: {
      type: 'string',
      allowNull: true,
      description: 'Stage such as SCHOOL, UNDERGRAD, PROFESSIONAL'
    },

    difficulty: {
      type: 'string',
      isIn: ['standard', 'advanced', 'expert'],
      defaultsTo: 'standard',
      description: 'Difficulty level of this learning path'
    },

    isDefault: {
      type: 'boolean',
      defaultsTo: false,
      description: 'Whether this is the default system path for grade + subject'
    },

    isActive: {
      type: 'boolean',
      defaultsTo: true
    },

    userId: {
      model: 'appuser',
      description: 'If present, this path is a user-specific customized path'
    },

    description: {
      type: 'string',
      allowNull: true
    },

    topics: {
      collection: 'learningpathtopic',
      via: 'pathId'
    }

  }

};
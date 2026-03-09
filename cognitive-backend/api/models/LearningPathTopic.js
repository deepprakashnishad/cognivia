module.exports = {

  tableName: 'learning_path_topics',

  attributes: {

    pathId: {
      model: 'learningpath',
      required: true,
      description: 'Learning path to which this topic belongs'
    },

    topicId: {
      model: 'topic',
      required: true,
      description: 'Topic included in the learning path'
    },

    order: {
      type: 'number',
      required: true,
      description: 'Order of topic within the learning path'
    },

    isOptional: {
      type: 'boolean',
      defaultsTo: false,
      description: 'Optional topics user may skip'
    }

  }

};
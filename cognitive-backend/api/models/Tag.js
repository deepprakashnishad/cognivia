/**
 * Tag.js
 *
 * @description :: Model for managing tags/keywords across the application
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {
  tableName: 'tags',
  
  attributes: {

    // Tag name/value
    name: {
      type: 'string',
      required: true,
      maxLength: 100,
    },

    // Tag category/type (e.g., 'skill', 'interest', 'subject', 'topic', etc.)
    category: {
      type: 'string',
      required: true,
      maxLength: 50,
    },

    // Normalized version for searching
    normalizedName: {
      type: 'string',
      required: true,
    },

    // Usage count - increments when tag is used
    usageCount: {
      type: 'number',
      defaultsTo: 0,
    },

    // Additional metadata
    description: {
      type: 'string',
      allowNull: true,
    },

    // Color for UI display (optional)
    color: {
      type: 'string',
      allowNull: true,
    },

    // Whether tag is active
    isActive: {
      type: 'boolean',
      defaultsTo: true,
    },

    // Who created this tag
    createdBy: {
      type: 'string',
      allowNull: true,
    },

    // Timestamps
    createdAt: {
      type: 'number',
      autoCreatedAt: true,
    },

    updatedAt: {
      type: 'number',
      autoUpdatedAt: true,
    },
  },

  // Lifecycle callbacks
  beforeCreate: function(valuesToSet, proceed) {
    // Normalize name for searching
    if (valuesToSet.name) {
      valuesToSet.normalizedName = valuesToSet.name.toLowerCase().trim();
    }
    return proceed();
  },

  beforeUpdate: function(valuesToSet, proceed) {
    // Normalize name if it's being updated
    if (valuesToSet.name) {
      valuesToSet.normalizedName = valuesToSet.name.toLowerCase().trim();
    }
    return proceed();
  },
};

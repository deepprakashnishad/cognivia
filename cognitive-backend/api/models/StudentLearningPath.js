/**
 * StudentLearningPath.js
 *
 * Junction table for many-to-many relationship between Students and LearningPaths.
 * Tracks which learning paths are assigned to which students.
 * 
 * PURPOSE:
 * - Assign learning paths to students
 * - Track assignment dates and status
 * - Support path completion tracking
 * - Enable personalized learning path management
 * 
 * @description :: Junction model for student learning path assignments
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {

  tableName: 'student_learning_paths',

  attributes: {

    /**
     * Reference to Student
     */
    studentId: {
      model: 'student',
      required: true,
      columnName: 'student_id',
    },

    /**
     * Reference to LearningPath
     */
    learningPathId: {
      model: 'learningpath',
      required: true,
      columnName: 'learning_path_id',
    },

    /**
     * Date when this path was assigned to the student
     */
    assignedAt: {
      type: 'ref',
      columnType: 'datetime',
      autoCreatedAt: true,
    },

    /**
     * Status of this learning path assignment
     * - active: Currently active and available to student
     * - inactive: Deactivated/removed from student
     * - completed: Student has completed this path
     */
    status: {
      type: 'string',
      isIn: ['active', 'inactive', 'completed'],
      defaultsTo: 'active',
    },

    /**
     * Date when status was last changed
     */
    statusChangedAt: {
      type: 'ref',
      columnType: 'datetime',
    },

    /**
     * Date when the path was completed (if status is 'completed')
     */
    completedAt: {
      type: 'ref',
      columnType: 'datetime',
    },

    /**
     * User who assigned this path (educator/admin)
     */
    assignedBy: {
      model: 'appuser',
      columnName: 'assigned_by',
    },

    /**
     * Progress percentage (0-100)
     * Updated as student completes topics in the path
     */
    progress: {
      type: 'number',
      defaultsTo: 0,
      min: 0,
      max: 100,
    },

    /**
     * Additional metadata
     */
    metadata: {
      type: 'json',
      defaultsTo: {},
      description: 'Additional metadata like notes, custom settings, etc.'
    },

  },

};

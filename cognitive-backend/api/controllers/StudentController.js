/**
 * StudentController
 *
 * Controller for student profile management.
 * 
 * RESPONSIBILITIES:
 * - Handle student profile updates
 * - Handle student profile retrieval
 * - Manage student-specific settings
 * 
 * ARCHITECTURE:
 * - Controllers handle HTTP concerns only
 * - Validation at controller level
 * - Business logic can be delegated to services if needed
 * - Responses follow REST conventions
 * 
 * @description :: Server-side actions for handling student profiles.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {

  /**
   * Get current student profile
   * 
   * GET /api/student/profile
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  getProfile: async function(req, res) {
    try {
      const userId = req.user.id; // Set by isAuthenticated policy

      // Find student profile
      const student = await Student.findOne({ userId });

      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student profile not found',
        });
      }

      return res.ok({
        message: 'Student profile retrieved successfully',
        student,
      });

    } catch (err) {
      sails.log.error('Get profile error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve student profile',
      });
    }
  },

  /**
   * Update student profile
   * 
   * PUT /api/student/profile
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body (all fields optional):
   * {
   *   "fullName": "John Doe",
   *   "dateOfBirth": "2010-05-15",
   *   "gender": "male",
   *   "grade": 8,
   *   "school": "ABC High School",
   *   "board": "CBSE",
   *   "academicYear": "2024-2025",
   *   "favoriteSubject": "Mathematics",
   *   "learningPreferences": ["visual", "interactive"],
   *   "preferredLanguage": "en",
   *   "guardianContact": {
   *     "name": "Jane Doe",
   *     "email": "jane@example.com",
   *     "phone": "+1234567890",
   *     "relation": "mother"
   *   },
   *   "emergencyContact": {
   *     "name": "John Sr.",
   *     "phone": "+1234567890",
   *     "relation": "father"
   *   },
   *   "accommodations": ["extra-time"],
   *   "interests": ["coding", "gaming", "science"],
   *   "timezone": "Asia/Kolkata",
   *   "avatarUrl": "https://example.com/avatar.jpg",
   *   "bio": "I love learning and exploring new things!"
   * }
   */
  updateProfile: async function(req, res) {
    try {
      const userId = req.user.id; // Set by isAuthenticated policy
      const updates = req.body;

      // Find student profile
      const student = await Student.findOne({ userId });

      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student profile not found. Please create a profile first.',
        });
      }

      // Define allowed fields for update
      const allowedFields = [
        'fullName',
        'dateOfBirth',
        'gender',
        'grade',
        'school',
        'board',
        'academicYear',
        'favoriteSubject',
        'learningPreferences',
        'preferredLanguage',
        'guardianContact',
        'emergencyContact',
        'accommodations',
        'interests',
        'timezone',
        'avatarUrl',
        'bio',
        'metadata'
      ];

      // Filter updates to only allowed fields
      const filteredUpdates = {};
      for (const field of allowedFields) {
        if (updates[field] !== undefined) {
          filteredUpdates[field] = updates[field];
        }
      }

      // Validate specific fields
      const Grading = require('../utils/grading');
      const VALID_GRADE_CODES = Grading.GRADES.map(g => g.code);
      if (filteredUpdates.grade !== undefined) {
        if (!VALID_GRADE_CODES.includes(filteredUpdates.grade)) {
          return res.badRequest({
            error: 'Validation Error',
            message: `Grade must be a valid grade code. Valid values: ${VALID_GRADE_CODES.join(', ')}`,
          });
        }
      }

      if (filteredUpdates.gender !== undefined) {
        const validGenders = ['male', 'female', 'other', 'prefer-not-to-say'];
        if (!validGenders.includes(filteredUpdates.gender)) {
          return res.badRequest({
            error: 'Validation Error',
            message: `Gender must be one of: ${validGenders.join(', ')}`,
          });
        }
      }

      if (filteredUpdates.preferredLanguage !== undefined) {
        const validLanguages = ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa'];
        if (!validLanguages.includes(filteredUpdates.preferredLanguage)) {
          return res.badRequest({
            error: 'Validation Error',
            message: `Preferred language must be one of: ${validLanguages.join(', ')}`,
          });
        }
      }

      // Validate guardian contact structure if provided
      if (filteredUpdates.guardianContact) {
        const guardian = filteredUpdates.guardianContact;
        if (guardian.email && !isValidEmail(guardian.email)) {
          return res.badRequest({
            error: 'Validation Error',
            message: 'Invalid guardian email format',
          });
        }
      }

      // Check if there are any updates to apply
      if (Object.keys(filteredUpdates).length === 0) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'No valid fields to update',
        });
      }

      // Update student profile
      const updatedStudent = await Student.updateOne({ id: student.id })
        .set(filteredUpdates);

      if (!updatedStudent) {
        return res.serverError({
          error: 'Internal Server Error',
          message: 'Failed to update student profile',
        });
      }

      // Fetch updated profile
      const refreshedStudent = await Student.findOne({ id: student.id });

      return res.ok({
        message: 'Student profile updated successfully',
        student: refreshedStudent,
      });

    } catch (err) {
      sails.log.error('Update profile error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update student profile',
        details: err.message,
      });
    }
  },

  /**
   * Create student profile
   * 
   * POST /api/student/profile
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body:
   * {
   *   "fullName": "John Doe",
   *   "grade": 8,
   *   // ... other optional fields
   * }
   */
  createProfile: async function(req, res) {
    try {
      const userId = req.user.id; // Set by isAuthenticated policy
      const profileData = req.body;

      // Check if profile already exists
      const existingProfile = await Student.findOne({ userId });
      if (existingProfile) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'Student profile already exists. Use PUT /api/student/profile to update.',
        });
      }

      // Validate required fields
      if (!profileData.fullName) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Full name is required',
        });
      }

      if (!profileData.grade) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Grade is required',
        });
      }

      // Create student profile
      const newStudent = await Student.create({
        userId,
        ...profileData,
      }).fetch();

      return res.status(201).json({
        message: 'Student profile created successfully',
        student: newStudent,
      });

    } catch (err) {
      sails.log.error('Create profile error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create student profile',
        details: err.message,
      });
    }
  },

  /**
   * Update student status
   * 
   * PATCH /api/student/profile/status
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body:
   * {
   *   "status": "active" | "inactive" | "graduated" | "transferred"
   * }
   */
  updateStatus: async function(req, res) {
    try {
      const userId = req.user.id;
      const { status } = req.body;

      const validStatuses = ['active', 'inactive', 'graduated', 'transferred'];
      if (!status || !validStatuses.includes(status)) {
        return res.badRequest({
          error: 'Validation Error',
          message: `Status must be one of: ${validStatuses.join(', ')}`,
        });
      }

      const student = await Student.findOne({ userId });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student profile not found',
        });
      }

      await Student.updateOne({ id: student.id }).set({ status });

      const updatedStudent = await Student.findOne({ id: student.id });

      return res.ok({
        message: 'Student status updated successfully',
        student: updatedStudent,
      });

    } catch (err) {
      sails.log.error('Update status error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update student status',
      });
    }
  },

  /**
   * List all students (for admin/educator)
   * 
   * GET /api/students
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Query params:
   * - search: Search by name
   * - grade: Filter by grade
   * - status: Filter by status
   * - school: Filter by school
   * - page: Page number (default: 1)
   * - limit: Items per page (default: 20)
   * - includeDeleted: Include deleted students (default: false)
   */
  list: async function(req, res) {
    try {
      const { search, grade, status, school, includeDeleted } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      // Build query criteria
      const criteria = {};
      
      if (search) {
        criteria.fullName = { contains: search };
      }
      
      if (grade) {
        criteria.grade = grade;
      }
      
      if (status) {
        criteria.status = status;
      }

      if (school) {
        criteria.school = school;
      }

      // Exclude deleted students by default
      if (includeDeleted !== 'true') {
        criteria.status = criteria.status || { '!=': 'deleted' };
      }

      // Get total count for pagination
      const total = await Student.count(criteria);

      // Fetch students with pagination
      const students = await Student.find(criteria)
        .sort('fullName ASC')
        .limit(limit)
        .skip(skip);

      return res.ok({
        success: true,
        data: students,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });

    } catch (err) {
      sails.log.error('List students error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve students',
      });
    }
  },

  /**
   * Create a new student account (for admin/educator)
   * 
   * POST /api/students
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body: {
   *   "email": "student@example.com", // required
   *   "password": "password123", // required, min 6 chars
   *   "fullName": "John Doe", // required
   *   "grade": "GRADE_8", // required
   *   "dateOfBirth": "2010-05-15",
   *   "gender": "male",
   *   "school": "ABC High School",
   *   "board": "CBSE",
   *   "academicYear": "2024-2025",
   *   "favoriteSubject": "Mathematics",
   *   "preferredLanguage": "en",
   *   ...other student fields...
   * }
   */
  create: async function(req, res) {
    try {
      const { email, password, fullName, grade, ...studentData } = req.body;

      // Validate required fields
      if (!email) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Email is required',
        });
      }

      if (!password) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Password is required',
        });
      }

      if (password.length < 6) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Password must be at least 6 characters',
        });
      }

      if (!fullName) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Full name is required',
        });
      }

      if (!grade) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Grade is required',
        });
      }

      // Check if user already exists
      const existingUser = await AppUser.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'User with this email already exists',
        });
      }

      // Create AppUser account
      const newUser = await AppUser.create({
        email,
        password, // Will be hashed by beforeCreate lifecycle
        role: 'student',
        emailVerified: false,
        authMethod: 'email',
        status: 'active',
      }).fetch();

      // Create Student profile
      const newStudent = await Student.create({
        userId: newUser.id,
        fullName,
        grade,
        status: 'active',
        ...studentData,
      }).fetch();

      return res.status(201).json({
        success: true,
        message: 'Student account created successfully',
        data: {
          ...newStudent,
          email: newUser.email,
        },
      });

    } catch (err) {
      sails.log.error('Create student error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create student account',
        details: err.message,
      });
    }
  },

  /**
   * Get learning paths assigned to a specific student
   * 
   * GET /api/students/:studentId/learning-paths
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  getLearningPaths: async function(req, res) {
    try {
      const { studentId } = req.params;

      // Verify student exists
      const student = await Student.findOne({ id: studentId });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Fetch active learning path assignments
      const assignments = await StudentLearningPath.find({
        studentId: studentId,
        status: 'active'
      }).populate('learningPathId');

      // Extract learning paths with assignment info
      const learningPaths = [];
      for (const assignment of assignments) {
        if (assignment.learningPathId) {
          const pathId = assignment.learningPathId.id;
          
          // Re-fetch the learning path with topics populated
          const path = await LearningPath.findOne({ id: pathId })
            .populate('topics', { sort: 'order ASC' });

          if (path) {
            // Populate full topic details
            const topicIds = path.topics.map(pt => pt.topicId);
            const topics = topicIds.length > 0 
              ? await Topic.find({ id: topicIds })
              : [];

            // Map topics with order information
            const populatedTopics = path.topics.map(pt => {
              const topic = topics.find(t => t.id === pt.topicId);
              return topic ? {
                ...topic,
                LearningPathTopic: {
                  order: pt.order,
                  isOptional: pt.isOptional
                }
              } : null;
            }).filter(t => t !== null);

            learningPaths.push({
              ...path,
              topics: populatedTopics,
              assignmentId: assignment.id,
              assignedAt: assignment.assignedAt,
              progress: assignment.progress,
              status: assignment.status
            });
          }
        }
      }

      return res.ok({
        success: true,
        data: learningPaths,
      });

    } catch (err) {
      sails.log.error('Get student learning paths error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve learning paths',
      });
    }
  },

  /**
   * Assign a learning path to a student
   * 
   * POST /api/students/:studentId/learning-paths
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body:
   * {
   *   "learningPathId": "path-id-here"
   * }
   */
  assignLearningPath: async function(req, res) {
    try {
      const { studentId } = req.params;
      const { learningPathId } = req.body;
      const assignedBy = req.user.id;

      // Validate required fields
      if (!learningPathId) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'learningPathId is required',
        });
      }

      // Verify student exists
      const student = await Student.findOne({ id: studentId });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Verify learning path exists
      const learningPath = await LearningPath.findOne({ id: learningPathId });
      if (!learningPath) {
        return res.notFound({
          error: 'Not Found',
          message: 'Learning path not found',
        });
      }

      // Check if assignment already exists
      const existingAssignment = await StudentLearningPath.findOne({
        studentId: studentId,
        learningPathId: learningPathId,
      });

      if (existingAssignment) {
        // If exists but inactive, reactivate it
        if (existingAssignment.status === 'inactive') {
          await StudentLearningPath.updateOne({ id: existingAssignment.id })
            .set({ 
              status: 'active', 
              statusChangedAt: new Date(),
              assignedBy: assignedBy
            });

          return res.ok({
            success: true,
            message: 'Learning path reactivated for student',
            data: await StudentLearningPath.findOne({ id: existingAssignment.id }),
          });
        }

        return res.status(409).json({
          error: 'Conflict',
          message: 'This learning path is already assigned to the student',
        });
      }

      // Create new assignment
      const assignment = await StudentLearningPath.create({
        studentId: studentId,
        learningPathId: learningPathId,
        assignedBy: assignedBy,
        status: 'active',
        statusChangedAt: new Date(),
      }).fetch();

      return res.status(201).json({
        success: true,
        message: 'Learning path assigned successfully',
        data: assignment,
      });

    } catch (err) {
      sails.log.error('Assign learning path error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to assign learning path',
      });
    }
  },

  /**
   * Deactivate/remove a learning path from a student
   * 
   * DELETE /api/students/:studentId/learning-paths/:assignmentId
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  removeLearningPath: async function(req, res) {
    try {
      const { studentId, assignmentId } = req.params;

      // Verify assignment exists and belongs to this student
      const assignment = await StudentLearningPath.findOne({
        id: assignmentId,
        studentId: studentId,
      });

      if (!assignment) {
        return res.notFound({
          error: 'Not Found',
          message: 'Learning path assignment not found',
        });
      }

      // Deactivate the assignment (soft delete)
      await StudentLearningPath.updateOne({ id: assignmentId })
        .set({ 
          status: 'inactive',
          statusChangedAt: new Date()
        });

      return res.ok({
        success: true,
        message: 'Learning path deactivated successfully',
      });

    } catch (err) {
      sails.log.error('Remove learning path error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to remove learning path',
      });
    }
  },

  /**
   * Get a specific student by ID (for admin/educator)
   * 
   * GET /api/students/:id
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  findOne: async function(req, res) {
    try {
      const { id } = req.params;

      const student = await Student.findOne({ id });
      
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Fetch associated user info
      const user = await AppUser.findOne({ id: student.userId });

      return res.ok({
        success: true,
        data: {
          ...student,
          email: user ? user.email : null,
          username: user ? user.username : null,
        },
      });

    } catch (err) {
      sails.log.error('Find student error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve student',
      });
    }
  },

  /**
   * Update a student (for admin/educator)
   * 
   * PUT /api/students/:id
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body: (all fields optional)
   * {
   *   "fullName": "John Doe",
   *   "grade": "GRADE_8",
   *   "school": "ABC High School",
   *   ...
   * }
   */
  update: async function(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Find student
      const student = await Student.findOne({ id });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Define allowed fields for update
      const allowedFields = [
        'fullName',
        'dateOfBirth',
        'gender',
        'grade',
        'school',
        'board',
        'academicYear',
        'favoriteSubject',
        'learningPreferences',
        'preferredLanguage',
        'guardianContact',
        'emergencyContact',
        'accommodations',
        'interests',
        'timezone',
        'avatarUrl',
        'bio',
        'metadata',
        'status'
      ];

      // Filter updates to only allowed fields
      const filteredUpdates = {};
      for (const field of allowedFields) {
        if (updates[field] !== undefined) {
          filteredUpdates[field] = updates[field];
        }
      }

      // Validate grade if provided
      if (filteredUpdates.grade !== undefined) {
        const Grading = require('../utils/grading');
        const VALID_GRADE_CODES = Grading.GRADES.map(g => g.code);
        if (!VALID_GRADE_CODES.includes(filteredUpdates.grade)) {
          return res.badRequest({
            error: 'Validation Error',
            message: `Grade must be a valid grade code. Valid values: ${VALID_GRADE_CODES.join(', ')}`,
          });
        }
      }

      // Validate status if provided
      if (filteredUpdates.status !== undefined) {
        const validStatuses = ['active', 'inactive', 'graduated', 'transferred', 'deleted'];
        if (!validStatuses.includes(filteredUpdates.status)) {
          return res.badRequest({
            error: 'Validation Error',
            message: `Status must be one of: ${validStatuses.join(', ')}`,
          });
        }
      }

      // Check if there are any updates to apply
      if (Object.keys(filteredUpdates).length === 0) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'No valid fields to update',
        });
      }

      // Update student
      await Student.updateOne({ id }).set(filteredUpdates);

      const updatedStudent = await Student.findOne({ id });

      return res.ok({
        success: true,
        message: 'Student updated successfully',
        data: updatedStudent,
      });

    } catch (err) {
      sails.log.error('Update student error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to update student',
      });
    }
  },

  /**
   * Soft delete a student (for admin only)
   * Sets status to 'deleted' - NEVER actually deletes from DB
   * 
   * DELETE /api/students/:id
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  softDelete: async function(req, res) {
    try {
      const { id } = req.params;

      const student = await Student.findOne({ id });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Soft delete - only update status
      await Student.updateOne({ id }).set({ 
        status: 'deleted',
        metadata: {
          ...student.metadata,
          deletedAt: new Date().toISOString(),
          deletedBy: req.user.id
        }
      });

      return res.ok({
        success: true,
        message: 'Student deactivated successfully',
      });

    } catch (err) {
      sails.log.error('Soft delete student error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to deactivate student',
      });
    }
  },

  /**
   * Reset student password (for admin/educator)
   * 
   * POST /api/students/:id/reset-password
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   * 
   * Body:
   * {
   *   "newPassword": "newpassword123"
   * }
   */
  resetPassword: async function(req, res) {
    try {
      const { id } = req.params;
      const { newPassword } = req.body;

      if (!newPassword || newPassword.length < 6) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Password must be at least 6 characters long',
        });
      }

      const student = await Student.findOne({ id });
      if (!student) {
        return res.notFound({
          error: 'Not Found',
          message: 'Student not found',
        });
      }

      // Find associated user
      const user = await AppUser.findOne({ id: student.userId });
      if (!user) {
        return res.notFound({
          error: 'Not Found',
          message: 'Associated user account not found',
        });
      }

      // Hash the new password
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user password
      await AppUser.updateOne({ id: user.id }).set({ 
        password: hashedPassword 
      });

      return res.ok({
        success: true,
        message: 'Password reset successfully',
      });

    } catch (err) {
      sails.log.error('Reset password error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to reset password',
      });
    }
  },

  /**
   * Get available grades (for filter dropdown)
   * Returns distinct grades from students who are not deleted
   * 
   * GET /api/students/filters/grades
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  getAvailableGrades: async function(req, res) {
    try {
      // Get all non-deleted students
      const students = await Student.find({
        status: { '!=': 'deleted' },
        grade: { '!=': null }
      });

      // Extract unique grades
      const grades = [...new Set(students.map(s => s.grade))].filter(Boolean).sort();

      return res.ok({
        success: true,
        data: grades,
      });

    } catch (err) {
      sails.log.error('Get available grades error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve available grades',
      });
    }
  },

  /**
   * Get available schools (for filter dropdown)
   * Returns distinct schools from students who are not deleted
   * 
   * GET /api/students/filters/schools
   * 
   * Headers:
   * {
   *   "Authorization": "Bearer <token>"
   * }
   */
  getAvailableSchools: async function(req, res) {
    try {
      // Get all non-deleted students with schools
      const students = await Student.find({
        status: { '!=': 'deleted' },
        school: { '!=': null }
      });

      // Extract unique schools
      const schools = [...new Set(students.map(s => s.school))].filter(Boolean).sort();

      return res.ok({
        success: true,
        data: schools,
      });

    } catch (err) {
      sails.log.error('Get available schools error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to retrieve available schools',
      });
    }
  },

};

/**
 * Helper function to validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

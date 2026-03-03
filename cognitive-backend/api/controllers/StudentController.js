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

};

/**
 * Helper function to validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * AccessControlService.js
 * 
 * AUTHORITATIVE ACCESS CONTROL for progressive onboarding.
 * 
 * CORE RESPONSIBILITY:
 * Determine user access state and content entitlements server-side.
 * Frontend NEVER infers access - always relies on this service's response.
 * 
 * USER ACCESS STATES (Authoritative):
 * 1. GUEST - No account, no authentication
 * 2. REGISTERED_UNPAID - Account exists, not enrolled in any paid course
 * 3. PAID - Course purchased, full access granted
 * 
 * CONTENT ACCESS LEVELS (Per Course):
 * - preview_only: Guest users, see preview lessons only
 * - limited: Registered users, see preview + limited lessons
 * - full: Paid users, see all content
 * 
 * PROGRESSIVE ONBOARDING ARCHITECTURE:
 * - Access determination is FAST (single DB query with joins)
 * - Results are CACHEABLE (user state rarely changes mid-session)
 * - Abuse protection via rate limiting (not implemented here)
 * 
 * SECURITY PRINCIPLES:
 * - Never trust client-provided state
 * - Always verify purchases server-side
 * - Content filtering happens before delivery
 * - Preview limits enforced here, not in frontend
 */

module.exports = {

  /**
   * Determine user's access state for a specific course
   * 
   * @param {Number|null} userId - User ID (null for guests)
   * @param {Number} courseId - Course ID
   * @returns {Promise<Object>} Access state and entitlements
   * 
   * Response format:
   * {
   *   userState: 'GUEST' | 'REGISTERED_UNPAID' | 'PAID',
   *   accessLevel: 'preview_only' | 'limited' | 'full',
   *   canAccessCourse: boolean,
   *   availableLessons: [],
   *   previewLessons: [],
   *   limitedLessons: [],
   *   purchaseRequired: boolean,
   *   price: number
   * }
   */
  async getUserCourseAccess(userId, courseId) {
    
    // Fetch course details
    const course = await Course.findOne({ 
      id: courseId,
      status: 'published' // Only published courses accessible
    });

    if (!course) {
      throw new Error('Course not found or not available');
    }

    // GUEST STATE
    if (!userId) {
      return {
        userState: 'GUEST',
        accessLevel: 'preview_only',
        canAccessCourse: true, // Can browse, but limited
        availableLessons: course.previewLessons || [],
        previewLessons: course.previewLessons || [],
        limitedLessons: [],
        purchaseRequired: course.price > 0,
        price: course.price,
        currency: course.currency,
        message: 'Sign up to access more content'
      };
    }

    // Check if user has purchased this course
    const purchase = await Purchase.findOne({
      userId,
      courseId,
      paymentStatus: 'completed'
    });

    // PAID STATE
    if (purchase) {
      return {
        userState: 'PAID',
        accessLevel: 'full',
        canAccessCourse: true,
        availableLessons: 'all', // Special marker for full access
        previewLessons: course.previewLessons || [],
        limitedLessons: course.limitedAccessLessons || [],
        purchaseRequired: false,
        purchaseDate: purchase.purchaseDate,
        message: 'Full access granted'
      };
    }

    // REGISTERED_UNPAID STATE
    return {
      userState: 'REGISTERED_UNPAID',
      accessLevel: 'limited',
      canAccessCourse: true, // Can access more than guests
      availableLessons: [
        ...(course.previewLessons || []),
        ...(course.limitedAccessLessons || [])
      ],
      previewLessons: course.previewLessons || [],
      limitedLessons: course.limitedAccessLessons || [],
      purchaseRequired: course.price > 0,
      price: course.price,
      currency: course.currency,
      message: 'Purchase to unlock full course'
    };
  },

  /**
   * Determine user's global access state (across all courses)
   * 
   * @param {Number|null} userId - User ID (null for guests)
   * @returns {Promise<Object>} Global user state
   */
  async getUserGlobalState(userId) {
    
    // GUEST STATE
    if (!userId) {
      return {
        userState: 'GUEST',
        isAuthenticated: false,
        hasPurchases: false,
        purchasedCoursesCount: 0,
        message: 'Browse courses freely, sign up to save progress'
      };
    }

    // Check if user has any completed purchases
    const purchaseCount = await Purchase.count({
      userId,
      paymentStatus: 'completed'
    });

    // User with purchases
    if (purchaseCount > 0) {
      return {
        userState: 'PAID', // At least one course purchased
        isAuthenticated: true,
        hasPurchases: true,
        purchasedCoursesCount: purchaseCount,
        message: 'Welcome back! You have full access to your courses'
      };
    }

    // REGISTERED_UNPAID STATE
    return {
      userState: 'REGISTERED_UNPAID',
      isAuthenticated: true,
      hasPurchases: false,
      purchasedCoursesCount: 0,
      message: 'Explore our courses and purchase when ready'
    };
  },

  /**
   * Check if user can access specific lesson/module
   * 
   * @param {Number|null} userId - User ID
   * @param {Number} courseId - Course ID
   * @param {String} lessonId - Lesson/module ID
   * @returns {Promise<Object>} Access decision
   */
  async canAccessLesson(userId, courseId, lessonId) {
    
    const access = await this.getUserCourseAccess(userId, courseId);

    // Full access - can access any lesson
    if (access.accessLevel === 'full') {
      return {
        allowed: true,
        reason: 'Full course access'
      };
    }

    // Check if lesson is in available lessons
    const isAvailable = access.availableLessons === 'all' || 
                       access.availableLessons.includes(lessonId);

    if (isAvailable) {
      return {
        allowed: true,
        reason: access.accessLevel === 'preview_only' ? 'Preview access' : 'Limited access'
      };
    }

    return {
      allowed: false,
      reason: 'Purchase required for this lesson',
      purchaseRequired: true,
      price: access.price,
      userState: access.userState
    };
  },

  /**
   * Filter course content based on user access level
   * 
   * @param {Object} course - Full course object
   * @param {String} accessLevel - 'preview_only' | 'limited' | 'full'
   * @param {Array} availableLessons - Lessons user can access
   * @returns {Object} Filtered course content
   */
  filterCourseContent(course, accessLevel, availableLessons) {
    
    // Full access - return everything
    if (accessLevel === 'full' || availableLessons === 'all') {
      return {
        ...course,
        accessLevel: 'full',
        locked: false
      };
    }

    // Limited/Preview access - return only curriculum outline
    // Actual lesson content filtered by canAccessLesson()
    return {
      id: course.id,
      title: course.title,
      description: course.description,
      price: course.price,
      currency: course.currency,
      curriculumOutline: course.curriculumOutline,
      accessLevel,
      locked: true,
      availableLessons,
      message: accessLevel === 'preview_only' 
        ? 'Sign up to access more lessons'
        : 'Purchase to unlock full course'
    };
  },

  /**
   * Lightweight abuse prevention
   * Tracks guest preview access to prevent scraping
   * 
   * @param {String} ipAddress - Request IP
   * @param {Number} courseId - Course being accessed
   * @returns {Boolean} Whether access is allowed
   * 
   * NOTE: This is a placeholder. In production, use:
   * - Redis for rate limiting
   * - Fingerprinting for device tracking
   * - CAPTCHA for suspicious activity
   */
  async checkAbuseLimit(ipAddress, courseId) {
    // TODO: Implement rate limiting
    // For now, always allow (rely on HTTP-level rate limiting)
    return true;
  },

  /**
   * Get user's purchased courses (PAID state)
   * 
   * @param {Number} userId - User ID
   * @returns {Promise<Array>} List of purchased courses with full access
   */
  async getUserPurchasedCourses(userId) {
    
    const purchases = await Purchase.find({
      userId,
      paymentStatus: 'completed'
    }).populate('courseId');

    return purchases.map(purchase => ({
      courseId: purchase.courseId.id,
      title: purchase.courseId.title,
      description: purchase.courseId.description,
      purchaseDate: purchase.purchaseDate,
      accessLevel: 'full',
      moodleEnrolled: purchase.moodleEnrolled
    }));
  }
};

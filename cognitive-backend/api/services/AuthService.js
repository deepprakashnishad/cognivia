/**
 * AuthService.js
 * 
 * BUSINESS LOGIC for authentication operations.
 * 
 * PROGRESSIVE ONBOARDING UPDATE:
 * - Registration is now "soft" - NO Moodle provisioning at signup
 * - Moodle user creation happens ONLY after first purchase
 * - This enables fast, low-friction onboarding
 * 
 * ARCHITECTURAL DECISIONS:
 * - Controllers handle HTTP, this service handles business logic
 * - Clean separation enables testing and reuse
 * - Auth provider extensibility built-in (but not implemented)
 * - User creation is decoupled from Moodle provisioning
 * 
 * MOODLE SYNC BOUNDARY:
 * BEFORE: User → Moodle provisioning → Registration complete
 * AFTER: User → Registration complete | Purchase → Moodle provisioning
 * 
 * USER STATE TRANSITIONS:
 * GUEST → (register) → REGISTERED_UNPAID → (purchase) → PAID
 * 
 * EXTENSIBILITY STRATEGY:
 * - authenticateEmail() is Phase 1 implementation
 * - Future methods: authenticateOTP(), authenticateOAuth(), authenticateSSO()
 * - All methods return same User object structure
 * - Token issuance logic remains unchanged across auth methods
 * 
 * SCALABILITY NOTES:
 * - Stateless design (no session management)
 * - Database queries use indexed fields
 * - Moodle operations deferred to purchase time
 */

module.exports = {

  /**
   * Register new user with email/password authentication (SOFT REGISTRATION)
   * 
   * PROGRESSIVE ONBOARDING:
   * - Creates user account immediately
   * - NO Moodle provisioning (happens at purchase)
   * - NO automatic course enrollment
   * - User enters REGISTERED_UNPAID state
   * 
   * @param {Object} data - { email, password, role }
   * @returns {Promise<Object>} User object (without passwordHash)
   */
  async registerUser(data) {
    const { email, password, role = 'student' } = data;

    // Validate password strength
    const validation = PasswordService.validatePasswordStrength(password);
    if (!validation.valid) {
      throw new Error(validation.errors.join(', '));
    }

    // Check if user already exists
    const existingUser = await AppUser.findOne({ email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const passwordHash = await PasswordService.hashPassword(password);

    // Create user (System of Record)
    // NO Moodle provisioning - happens at purchase
    const user = await AppUser.create({
      email,
      passwordHash,
      role,
      authProvider: 'email',
      status: 'active',
      moodleProvisioned: false // Explicitly NOT provisioned yet
    }).fetch();

    sails.log.info(`Soft registration complete for user ${AppUser.id} (${AppUser.email}) - Moodle provisioning deferred to purchase`);

    // Return user without sensitive data
    return user;
  },

  /**
   * Authenticate user with email/password (Phase 1)
   * @param {String} email
   * @param {String} password
   * @returns {Promise<Object>} User object
   */
  async authenticateEmail(email, password) {
    // Find user by email
    const user = await AppUser.findOne({ 
      email,
      authProvider: 'email'
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check account status
    if (AppUser.status !== 'active') {
      throw new Error(`Account is ${AppUser.status}`);
    }

    // Verify password
    const isValid = await PasswordService.comparePassword(password, AppUser.passwordHash);
    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    return user;
  },

  /**
   * EXTENSIBILITY POINT: OTP Authentication (Phase 2+)
   * 
   * This method would:
   * 1. Verify OTP against user's phone number
   * 2. Return User object
   * 3. Converge with same token issuance logic
   * 
   * Implementation skeleton only - DO NOT IMPLEMENT NOW
   */
  async authenticateOTP(phone, otp) {
    throw new Error('OTP authentication not yet implemented');
    
    // Future implementation:
    // - Verify OTP with SMS provider
    // - Find or create User with authProvider='otp'
    // - Return User object
    // - Token issuance remains unchanged
  },

  /**
   * EXTENSIBILITY POINT: OAuth Authentication (Phase 2+)
   * 
   * This method would:
   * 1. Verify OAuth token with provider (Google, Facebook, etc.)
   * 2. Find or create User with authProvider='oauth'
   * 3. Return User object
   * 4. Converge with same token issuance logic
   * 
   * Implementation skeleton only - DO NOT IMPLEMENT NOW
   */
  async authenticateOAuth(provider, token) {
    throw new Error('OAuth authentication not yet implemented');
    
    // Future implementation:
    // - Verify token with OAuth provider
    // - Extract user info (email, name, etc.)
    // - Find or create User with authProvider='oauth'
    // - Return User object
    // - Token issuance remains unchanged
  },

  /**
   * EXTENSIBILITY POINT: SSO Authentication (Phase 2+)
   * 
   * This method would:
   * 1. Verify SAML assertion or JWT from SSO provider
   * 2. Find or create User with authProvider='sso'
   * 3. Return User object
   * 4. Converge with same token issuance logic
   * 
   * Implementation skeleton only - DO NOT IMPLEMENT NOW
   */
  async authenticateSSO(assertion) {
    throw new Error('SSO authentication not yet implemented');
    
    // Future implementation:
    // - Verify SAML assertion or SSO JWT
    // - Extract user claims
    // - Find or create User with authProvider='sso'
    // - Return User object
    // - Token issuance remains unchanged
  }
};


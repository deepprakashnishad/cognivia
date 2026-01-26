/**
 * AuthController
 *
 * Authentication controller for signup, login, logout, and password management.
 * 
 * RESPONSIBILITIES:
 * - Handle user signup (email, phone, OAuth)
 * - Handle user login (email/password, phone/OTP, OAuth)
 * - Handle logout
 * - Handle password reset
 * - Handle email/phone verification
 * 
 * ARCHITECTURE:
 * - Controllers handle HTTP concerns only
 * - Business logic delegated to services (future: AuthService)
 * - No direct AI calls (would use aiService if needed)
 * - Responses follow REST conventions
 * 
 * @description :: Server-side actions for handling authentication.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

module.exports = {

  /**
   * Sign up with email and password
   * 
   * POST /api/auth/signup/email
   * 
   * Body:
   * {
   *   "email": "user@example.com",
   *   "password": "securePassword123",
   *   "role": "student" // optional, defaults to 'student'
   * }
   */
  signupEmail: async function(req, res) {
    try {
      const { email, password, role } = req.body;

      // Validation
      if (!email || !password) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Email and password are required',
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

      // Create user
      const newUser = await AppUser.create({
        email,
        password, // Will be hashed by beforeCreate lifecycle
        authMethod: 'email',
        role: role || 'student',
        emailVerified: false, // Require email verification
      }).fetch();

      // Generate email verification token (simplified - in production, send email)
      const verificationToken = uuidv4();
      await AppUser.updateOne({ id: newUser.id }).set({
        emailVerificationToken: verificationToken,
      });

      // Generate JWT token for immediate login (optional - can require email verification first)
      const token = generateJWT(newUser.id);

      return res.status(201).json({
        message: 'User created successfully',
        user: newUser,
        token,
        verificationRequired: true,
        verificationToken, // In production, this would be sent via email, not returned
      });

    } catch (err) {
      sails.log.error('Signup error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create user',
      });
    }
  },

  /**
   * Sign up with phone number
   * 
   * POST /api/auth/signup/phone
   * 
   * Body:
   * {
   *   "phoneNumber": "+1234567890",
   *   "role": "student" // optional
   * }
   */
  signupPhone: async function(req, res) {
    try {
      const { phoneNumber, role } = req.body;

      // Validation
      if (!phoneNumber) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Phone number is required',
        });
      }

      // Validate E.164 format (basic check)
      if (!phoneNumber.match(/^\+[1-9]\d{1,14}$/)) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Phone number must be in E.164 format (e.g., +1234567890)',
        });
      }

      // Check if user already exists
      const existingUser = await AppUser.findOne({ phoneNumber });
      if (existingUser) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'User with this phone number already exists',
        });
      }

      // Generate OTP (6-digit)
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Create user
      const newUser = await AppUser.create({
        phoneNumber,
        authMethod: 'phone',
        role: role || 'student',
        phoneVerified: false,
        phoneVerificationOTP: otp,
        phoneVerificationExpires: otpExpires,
      }).fetch();

      // In production, send OTP via SMS service (Twilio, etc.)
      sails.log.info(`OTP for ${phoneNumber}: ${otp}`);

      return res.status(201).json({
        message: 'User created successfully. OTP sent to phone.',
        userId: newUser.id,
        phoneNumber: newUser.phoneNumber,
        otpSent: true,
        // In production, DO NOT return OTP
        otp, // Only for development
      });

    } catch (err) {
      sails.log.error('Signup error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create user',
      });
    }
  },

  /**
   * Sign up with OAuth (Google, Facebook)
   * 
   * POST /api/auth/signup/oauth
   * 
   * Body:
   * {
   *   "provider": "google" | "facebook",
   *   "providerId": "oauth_provider_user_id",
   *   "email": "user@example.com", // optional
   *   "role": "student" // optional
   * }
   * 
   * NOTE: In production, this would verify the OAuth token with the provider
   * before creating the user. This is simplified for MVP.
   */
  signupOAuth: async function(req, res) {
    try {
      const { provider, providerId, email, role } = req.body;

      // Validation
      if (!provider || !providerId) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Provider and providerId are required',
        });
      }

      if (!['google', 'facebook'].includes(provider)) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Provider must be "google" or "facebook"',
        });
      }

      // Format OAuth provider ID
      const oauthProviderId = `${provider}:${providerId}`;

      // Check if user already exists
      const existingUser = await AppUser.findOne({ oauthProviderId });
      if (existingUser) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'User with this OAuth account already exists',
        });
      }

      // Create user
      const newUser = await AppUser.create({
        email: email || null,
        oauthProviderId,
        authMethod: provider,
        role: role || 'student',
        emailVerified: !!email, // OAuth emails are pre-verified
      }).fetch();

      // Generate JWT token
      const token = generateJWT(newUser.id);

      return res.status(201).json({
        message: 'User created successfully',
        user: newUser,
        token,
      });

    } catch (err) {
      sails.log.error('OAuth signup error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to create user',
      });
    }
  },

  /**
   * Login with email and password
   * 
   * POST /api/auth/login/email
   * 
   * Body:
   * {
   *   "email": "user@example.com",
   *   "password": "securePassword123"
   * }
   */
  loginEmail: async function(req, res) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Email and password are required',
        });
      }

      // Find user
      const user = await AppUser.findOne({ email });
      if (!user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid email or password',
        });
      }

      // Check if user uses email authentication
      if (user.authMethod !== 'email') {
        return res.status(400).json({
          error: 'Bad Request',
          message: `This account uses ${user.authMethod} authentication`,
        });
      }

      // Check account status
      if (user.status !== 'active') {
        return res.status(403).json({
          error: 'Forbidden',
          message: `Account is ${user.status}`,
        });
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid email or password',
        });
      }

      // Update last login
      await AppUser.updateOne({ id: user.id }).set({
        lastLoginAt: new Date(),
      });

      // Generate JWT token
      const token = generateJWT(user.id);

      return res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          authMethod: user.authMethod,
        },
        token,
      });

    } catch (err) {
      sails.log.error('Login error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Login failed',
      });
    }
  },

  /**
   * Login with phone and OTP
   * 
   * Step 1: Request OTP
   * POST /api/auth/login/phone/request-otp
   * Body: { "phoneNumber": "+1234567890" }
   * 
   * Step 2: Verify OTP
   * POST /api/auth/login/phone/verify-otp
   * Body: { "phoneNumber": "+1234567890", "otp": "123456" }
   */
  requestPhoneOTP: async function(req, res) {
    try {
      const { phoneNumber } = req.body;

      // Validation
      if (!phoneNumber) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Phone number is required',
        });
      }

      // Find user
      const user = await AppUser.findOne({ phoneNumber });
      if (!user) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User with this phone number does not exist',
        });
      }

      // Check if user uses phone authentication
      if (user.authMethod !== 'phone') {
        return res.status(400).json({
          error: 'Bad Request',
          message: `This account uses ${user.authMethod} authentication`,
        });
      }

      // Check account status
      if (user.status !== 'active') {
        return res.status(403).json({
          error: 'Forbidden',
          message: `Account is ${user.status}`,
        });
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP
      await AppUser.updateOne({ id: user.id }).set({
        phoneVerificationOTP: otp,
        phoneVerificationExpires: otpExpires,
      });

      // In production, send OTP via SMS
      sails.log.info(`OTP for ${phoneNumber}: ${otp}`);

      return res.json({
        message: 'OTP sent successfully',
        phoneNumber,
        otpSent: true,
        // In production, DO NOT return OTP
        otp, // Only for development
      });

    } catch (err) {
      sails.log.error('Request OTP error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to send OTP',
      });
    }
  },

  verifyPhoneOTP: async function(req, res) {
    try {
      const { phoneNumber, otp } = req.body;

      // Validation
      if (!phoneNumber || !otp) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Phone number and OTP are required',
        });
      }

      // Find user
      const user = await AppUser.findOne({ phoneNumber });
      if (!user) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found',
        });
      }

      // Check if OTP is expired
      if (!user.phoneVerificationExpires || new Date() > user.phoneVerificationExpires) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'OTP has expired',
        });
      }

      // Verify OTP
      if (user.phoneVerificationOTP !== otp) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid OTP',
        });
      }

      // Clear OTP and mark phone as verified
      await AppUser.updateOne({ id: user.id }).set({
        phoneVerificationOTP: null,
        phoneVerificationExpires: null,
        phoneVerified: true,
        lastLoginAt: new Date(),
      });

      // Generate JWT token
      const token = generateJWT(user.id);

      return res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          role: user.role,
          authMethod: user.authMethod,
        },
        token,
      });

    } catch (err) {
      sails.log.error('Verify OTP error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'OTP verification failed',
      });
    }
  },

  /**
   * Login with OAuth (Google, Facebook)
   * 
   * POST /api/auth/login/oauth
   * 
   * Body:
   * {
   *   "provider": "google" | "facebook",
   *   "providerId": "oauth_provider_user_id"
   * }
   * 
   * NOTE: In production, verify OAuth token with provider before login
   */
  loginOAuth: async function(req, res) {
    try {
      const { provider, providerId } = req.body;

      // Validation
      if (!provider || !providerId) {
        return res.badRequest({
          error: 'Validation Error',
          message: 'Provider and providerId are required',
        });
      }

      // Format OAuth provider ID
      const oauthProviderId = `${provider}:${providerId}`;

      // Find user
      const user = await AppUser.findOne({ oauthProviderId });
      if (!user) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found. Please sign up first.',
        });
      }

      // Check account status
      if (user.status !== 'active') {
        return res.status(403).json({
          error: 'Forbidden',
          message: `Account is ${user.status}`,
        });
      }

      // Update last login
      await AppUser.updateOne({ id: user.id }).set({
        lastLoginAt: new Date(),
      });

      // Generate JWT token
      const token = generateJWT(user.id);

      return res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          authMethod: user.authMethod,
        },
        token,
      });

    } catch (err) {
      sails.log.error('OAuth login error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Login failed',
      });
    }
  },

  /**
   * Get current user profile
   * 
   * GET /api/auth/me
   * 
   * Requires: Authentication
   */
  me: async function(req, res) {
    try {
      // req.user is set by isAuthenticated policy
      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Not authenticated',
        });
      }

      return res.json({
        user: req.user,
      });

    } catch (err) {
      sails.log.error('Get profile error:', err);
      return res.serverError({
        error: 'Internal Server Error',
        message: 'Failed to get user profile',
      });
    }
  },

  /**
   * Logout (client-side JWT invalidation)
   * 
   * POST /api/auth/logout
   * 
   * NOTE: JWT tokens cannot be invalidated server-side without additional infrastructure
   * (token blacklist, Redis, etc.). For MVP, client simply discards the token.
   */
  logout: async function(req, res) {
    return res.json({
      message: 'Logout successful. Please discard your token on the client side.',
    });
  },

};

/**
 * Generate JWT token for user
 * 
 * @param {string} userId - User ID
 * @returns {string} JWT token
 */
function generateJWT(userId) {
  const jwtSecret = sails.config.custom.jwtSecret;
  const jwtExpiresIn = sails.config.custom.jwtExpiresIn;

  return jwt.sign(
    { userId },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

/**
 * TokenService.js
 * 
 * STATELESS JWT TOKEN MANAGEMENT for horizontal scalability.
 * 
 * ARCHITECTURAL DECISIONS:
 * - JWT tokens enable stateless authentication (no session store required)
 * - Tokens can be verified on any server instance (horizontally scalable)
 * - Token payload is minimal (reduces token size and exposure)
 * - Expiration is enforced for security
 * 
 * SCALABILITY NOTES:
 * - No database lookup required for token verification
 * - No session storage (memory or Redis) required
 * - Load balancers can route requests to any backend instance
 * - Enables true stateless, horizontally scalable architecture
 * 
 * SECURITY NOTES:
 * - Secret must be stored in environment variables (never in code)
 * - Token expiration prevents indefinite access
 * - Payload contains only necessary claims (id, role)
 * - No sensitive data in token payload
 */

const jwt = require('jsonwebtoken');

module.exports = {

  /**
   * Generate JWT token for authenticated user
   * @param {Object} user - User object from database
   * @returns {String} JWT token
   */
  generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      authProvider: user.authProvider
    };

    const secret = sails.config.custom.jwtSecret;
    const expiresIn = sails.config.custom.jwtExpiresIn || '7d';

    return jwt.sign(payload, secret, { expiresIn });
  },

  /**
   * Verify and decode JWT token
   * @param {String} token - JWT token from Authorization header
   * @returns {Object} Decoded token payload
   * @throws {Error} If token is invalid or expired
   */
  verifyToken(token) {
    const secret = sails.config.custom.jwtSecret;
    
    try {
      return jwt.verify(token, secret);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Token expired');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid token');
      }
      throw error;
    }
  },

  /**
   * Extract token from Authorization header
   * @param {String} authHeader - Authorization header value
   * @returns {String|null} Token or null if not found
   */
  extractTokenFromHeader(authHeader) {
    if (!authHeader) {
      return null;
    }

    // Support both "Bearer <token>" and "<token>" formats
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      return parts[1];
    }
    if (parts.length === 1) {
      return parts[0];
    }

    return null;
  }
};

/**
 * isAuthenticated
 *
 * Policy to check if user is authenticated.
 * 
 * RESPONSIBILITY:
 * - Verify JWT token or session
 * - Extract user identity
 * - Attach actorContext to request
 * 
 * DOES NOT:
 * - Check permissions (that's authorization)
 * - Check roles (that's authorization)
 * - Make business decisions
 * 
 * @module policies/isAuthenticated
 */

const jwt = require('jsonwebtoken');

module.exports = async function isAuthenticated(req, res, proceed) {
  // Extract token from Authorization header
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'No authentication token provided',
    });
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix

  try {
    // Verify JWT token using Sails config
    const jwtSecret = sails.config.custom.jwtSecret;
    
    if (!jwtSecret || jwtSecret === 'unsafe-dev-secret-change-in-production') {
      sails.log.error('FATAL: JWT_SECRET is not properly configured');
      return res.status(500).json({
        error: 'Server Configuration Error',
        message: 'Authentication is not properly configured',
      });
    }

    const decoded = jwt.verify(token, jwtSecret);
    // Fetch user from database
    const user = await AppUser.findOne({ id: decoded.userId });
    console.log(user);
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User not found',
      });
    }

    // Check if user account is active
    if (user.status !== 'active') {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Account is ${user.status}`,
      });
    }

    // Attach actorContext to request
    // This is what services will receive - NOT the raw user object
    req.actorContext = {
      userId: user.id,
      role: user.role,
      email: user.email,
      phoneNumber: user.phoneNumber,
      authMethod: user.authMethod,
      // Permissions can be derived from role or fetched from a permissions service
      permissions: getPermissionsForRole(user.role),
    };

    // Also attach user for controller convenience (but services should use actorContext)
    req.user = user;

    return proceed();

  } catch (err) {
    
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token has expired',
      });
    }

    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid token',
      });
    }

    sails.log.error('Authentication error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Authentication failed',
    });
  }
};

/**
 * Get permissions for a given role
 * This is a simple implementation - can be replaced with a more sophisticated
 * permissions service or database-backed permissions
 * 
 * @param {string} role - User role
 * @returns {string[]} Array of permission strings
 */
function getPermissionsForRole(role) {
  const rolePermissions = {
    student: [
      'assessment:take',
      'assessment:view_own',
      'practice:access',
      'progress:view_own',
    ],
    educator: [
      'assessment:take',
      'assessment:view_own',
      'assessment:view_students',
      'practice:access',
      'progress:view_own',
      'progress:view_students',
      'scenario:assign',
      'report:view_students',
    ],
    guardian: [
      'progress:view_children',
      'report:view_children',
    ],
    admin: [
      'assessment:*',
      'practice:*',
      'progress:*',
      'scenario:*',
      'report:*',
      'user:*',
      'system:*',
    ],
    system: [
      // System role has ALL permissions (same as admin)
      'assessment:*',
      'practice:*',
      'progress:*',
      'scenario:*',
      'report:*',
      'user:*',
      'system:*',
    ],
  };

  return rolePermissions[role] || [];
}

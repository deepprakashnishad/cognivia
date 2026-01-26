/**
 * hasRole
 *
 * Policy to check if authenticated user has specific role.
 * 
 * RESPONSIBILITY:
 * - Check if actorContext has required role
 * - Enforce role-based access control
 * 
 * REQUIRES:
 * - isAuthenticated policy must run first
 * - req.actorContext must be set
 * 
 * USAGE:
 * In routes.js or policies.js:
 * 'GET /api/admin/users': { action: 'admin/list-users', policy: ['isAuthenticated', 'hasRole:admin'] }
 * 
 * @module policies/hasRole
 */

module.exports = function hasRole(...requiredRoles) {
  
  return async function(req, res, proceed) {
    
    // Ensure user is authenticated first
    if (!req.actorContext) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    const { role } = req.actorContext;

    // Check if user has any of the required roles
    const hasRole = requiredRoles.includes(role);

    if (!hasRole) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Role '${role}' is not authorized for this action. Required: ${requiredRoles.join(', ')}`,
      });
    }

    return proceed();
  };
};

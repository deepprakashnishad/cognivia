/**
 * hasPermission
 *
 * Policy to check if authenticated user has specific permission.
 * 
 * RESPONSIBILITY:
 * - Check if actorContext has required permission
 * - Enforce permission-based access control
 * 
 * REQUIRES:
 * - isAuthenticated policy must run first
 * - req.actorContext must be set
 * 
 * USAGE:
 * In routes.js or policies.js:
 * 'POST /api/scenarios': { action: 'scenarios/create', policy: ['isAuthenticated', 'hasPermission:scenario:create'] }
 * 
 * @module policies/hasPermission
 */

module.exports = function hasPermission(requiredPermission) {
  
  return async function(req, res, proceed) {
    
    // Ensure user is authenticated first
    if (!req.actorContext) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    const { permissions, role } = req.actorContext;

    // Admin and System roles have all permissions
    if (role === 'admin' || role === 'system') {
      return proceed();
    }

    // Check if user has the required permission
    const hasPermission = permissions.some(permission => {
      // Exact match
      if (permission === requiredPermission) {
        return true;
      }

      // Wildcard match (e.g., 'assessment:*' matches 'assessment:take')
      if (permission.endsWith(':*')) {
        const permissionPrefix = permission.substring(0, permission.length - 2);
        return requiredPermission.startsWith(permissionPrefix + ':');
      }

      return false;
    });

    if (!hasPermission) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Permission denied: ${requiredPermission}`,
      });
    }

    return proceed();
  };
};

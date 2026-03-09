/**
 * optionalAuth
 *
 * Optional authentication policy - tries to authenticate the user if a token is provided,
 * but allows the request to continue even if no token or invalid token is present.
 * 
 * This populates req.user if authentication succeeds, but does not block the request otherwise.
 *
 * @description :: Policy to optionally authenticate requests via JWT tokens
 * @help        :: See https://sailsjs.com/docs/concepts/policies
 */

console.log('🔵 optionalAuth.js policy file loaded');

module.exports = async function (req, res, proceed) {
  console.log('========== OPTIONAL AUTH POLICY START ==========');
  console.log('Request URL:', req.url);
  console.log('Request Method:', req.method);
  
  // Get the JWT token from headers
  const authHeader = req.headers.authorization;
  console.log('Authorization header:', authHeader);
  
  // If no authorization header, just continue without setting req.user
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('No auth header - proceeding without user');
    console.log('========== OPTIONAL AUTH POLICY END (no auth) ==========');
    return proceed();
  }

  try {
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify the token
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, sails.config.custom.jwtSecret);
    
    // Find the user
    const user = await AppUser.findOne({ id: decoded.userId });
    
    if (user) {
      // Attach user to request object
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        isActive: user.isActive,
      };
      
      console.log('User authenticated:', user.id, user.role);
    } else {
      console.log('Token valid but user not found');
    }
    
    console.log('========== OPTIONAL AUTH POLICY END (with auth) ==========');
    return proceed();
    
  } catch (err) {
    // Token is invalid or expired, but we don't fail the request
    console.log('Token verification failed:', err.message);
    console.log('========== OPTIONAL AUTH POLICY END (auth failed) ==========');
    return proceed();
  }
};

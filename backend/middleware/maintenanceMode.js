import Setting from '../models/Setting.js';

const maintenanceMode = async (req, res, next) => {
  try {
    const settings = await Setting.findOne();
    
    // Check if maintenance mode is ON
    if (settings?.general?.maintenanceMode) {
      // Allow admins to skip maintenance mode
      // User info is attached by 'protect' middleware which usually runs before this check 
      // where access control is needed. Or we check the routes.
      
      // If the user is logged in and is an admin, let them through
      if (req.user && req.user.role === 'admin') {
        return next();
      }

      // Exclude maintenance check for certain paths (like auth login or admin routes if we want)
      // Actually, we already handle login rejection in authController.
      // We want to block all other API requests for non-admins.
      
      // To be safe, we only block if the user is authenticated and is NOT an admin.
      // Unauthenticated users are already blocked by 'protect' middleware in most routes.
      
      // For public routes, we might also want to block them.
      
      if (req.user && req.user.role !== 'admin') {
        return res.status(503).json({ message: 'System is under maintenance. Access restricted to admins.' });
      }
    }
    
    next();
  } catch (error) {
    next(); // Continue on error to avoid blocking the whole system if DB fails
  }
};

export default maintenanceMode;

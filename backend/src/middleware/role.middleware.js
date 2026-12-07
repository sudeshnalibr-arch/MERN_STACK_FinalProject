
const {
  ROLES,
  hasPermission,
} = require("../constants/roles");

const STATUS_CODES = require("../constants/statusCodes");
const MESSAGES = require("../constants/messages");

// Check whether the user has one of the allowed roles
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(STATUS_CODES.FORBIDDEN).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};

// Check whether the user has a specific permission
const authorizePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.UNAUTHORIZED,
      });
    }

    const allowed = hasPermission(req.user.role, permission);

    if (!allowed) {
      return res.status(STATUS_CODES.FORBIDDEN).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};

module.exports = {
  authorizeRoles,
  authorizePermission,
};

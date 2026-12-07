const STATUS_CODES = require("../constants/statusCodes");
const MESSAGES = require("../constants/messages");

// Validate request data using a Joi schema
const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(STATUS_CODES.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.VALIDATION_ERROR,
        errors,
      });
    }

    // Replace request data with validated data
    req[property] = value;

    next();
  };
};

module.exports = validate;

const Joi = require("joi");

// MongoDB ObjectId validation
const objectIdSchema = Joi.string()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .message("Invalid MongoDB ObjectId format.");

// Email validation
const emailSchema = Joi.string()
  .trim()
  .lowercase()
  .email()
  .max(255)
  .messages({
    "string.email": "Please provide a valid email address.",
    "string.empty": "Email is required.",
  });

// Password validation
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-={}[\]:;"'<>,./\\|`~]).+$/)
  .messages({
    "string.min": "Password must contain at least 8 characters.",
    "string.max": "Password cannot exceed 128 characters.",
    "string.pattern.base":
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
  });

// Name validation
const nameSchema = Joi.string()
  .trim()
  .min(2)
  .max(100)
  .pattern(/^[\p{L}\p{M} .'-]+$/u)
  .messages({
    "string.min": "Name must contain at least 2 characters.",
    "string.max": "Name cannot exceed 100 characters.",
    "string.pattern.base": "Name contains invalid characters.",
  });

// Phone number validation
const phoneSchema = Joi.string()
  .trim()
  .pattern(/^\+?[1-9]\d{7,14}$/)
  .messages({
    "string.pattern.base": "Please provide a valid phone number.",
  });

// Pagination validation
const paginationSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10),

  sortBy: Joi.string()
    .valid("createdAt", "updatedAt", "name", "email")
    .default("createdAt"),

  sortOrder: Joi.string()
    .valid("asc", "desc")
    .default("desc"),
});

// Date validation
const dateSchema = Joi.date()
  .iso()
  .messages({
    "date.format": "Please provide a valid ISO date.",
  });

// URL validation
const urlSchema = Joi.string()
  .trim()
  .uri({
    scheme: ["http", "https"],
  })
  .messages({
    "string.uri": "Please provide a valid HTTP or HTTPS URL.",
  });

// Search validation
const searchSchema = Joi.object({
  search: Joi.string()
    .trim()
    .max(100)
    .allow(""),

  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10),
});

// MongoDB ID parameter validation
const idParamSchema = Joi.object({
  id: objectIdSchema.required(),
});

// Active status validation
const activeStatusSchema = Joi.boolean();

// Common status validation
const statusSchema = Joi.string()
  .trim()
  .min(2)
  .max(30);

// Optional text validation
const optionalTextSchema = Joi.string()
  .trim()
  .max(1000)
  .allow("", null);

// File validation
const fileMetadataSchema = Joi.object({
  fileName: Joi.string()
    .trim()
    .max(255)
    .required(),

  fileSize: Joi.number()
    .positive()
    .max(10 * 1024 * 1024)
    .required(),

  mimeType: Joi.string()
    .required(),
});

// Reusable date range validation
const dateRangeSchema = Joi.object({
  from: Joi.date().iso().optional(),

  to: Joi.date()
    .iso()
    .min(Joi.ref("from"))
    .optional(),
});

// Export all common schemas
module.exports = {
  objectIdSchema,
  emailSchema,
  passwordSchema,
  nameSchema,
  phoneSchema,
  paginationSchema,
  dateSchema,
  urlSchema,
  searchSchema,
  idParamSchema,
  activeStatusSchema,
  statusSchema,
  optionalTextSchema,
  fileMetadataSchema,
  dateRangeSchema,
};
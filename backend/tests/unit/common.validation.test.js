
const {
  objectIdSchema,
  emailSchema,
  passwordSchema,
  nameSchema,
  phoneSchema,
} = require("../../src/validators/common.validation");

describe("Common Validation Tests", () => {
  describe("ObjectId validation", () => {
    test("should accept a valid MongoDB ObjectId", () => {
      const result = objectIdSchema.validate(
        "507f1f77bcf86cd799439011"
      );

      expect(result.error).toBeUndefined();
    });

    test("should reject an invalid ObjectId", () => {
      const result = objectIdSchema.validate("invalid-id");

      expect(result.error).toBeDefined();
    });
  });

  describe("Email validation", () => {
    test("should accept a valid email", () => {
      const result = emailSchema.validate(
        "candidate@example.com"
      );

      expect(result.error).toBeUndefined();
    });

    test("should reject an invalid email", () => {
      const result = emailSchema.validate("invalid-email");

      expect(result.error).toBeDefined();
    });
  });

  describe("Password validation", () => {
    test("should accept a strong password", () => {
      const result = passwordSchema.validate("Test@1234");

      expect(result.error).toBeUndefined();
    });

    test("should reject a weak password", () => {
      const result = passwordSchema.validate("test");

      expect(result.error).toBeDefined();
    });
  });

  describe("Name validation", () => {
    test("should accept a valid name", () => {
      const result = nameSchema.validate("John Smith");

      expect(result.error).toBeUndefined();
    });

    test("should reject an invalid name", () => {
      const result = nameSchema.validate("John123");

      expect(result.error).toBeDefined();
    });
  });

  describe("Phone validation", () => {
    test("should accept a valid phone number", () => {
      const result = phoneSchema.validate("+919876543210");

      expect(result.error).toBeUndefined();
    });
  });
});

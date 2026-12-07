const cloudinary = require("../config/cloudinary");
const logger = require("../logger/logger");

/**
 * Upload a file buffer to Cloudinary.
 */
const uploadFile = (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
      return reject(new Error("Valid file buffer is required"));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || "ai-interview-platform",
        resource_type: options.resourceType || "auto",
        allowed_formats: options.allowedFormats,
        transformation: options.transformation,
      },
      (error, result) => {
        if (error) {
          logger.error("Cloudinary upload failed", {
            error: error.message,
          });

          return reject(error);
        }

        resolve(result);
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Upload a resume.
 */
const uploadResume = async (file) => {
  try {
    if (!file || !file.buffer) {
      throw new Error("Resume file is required");
    }

    const result = await uploadFile(file.buffer, {
      folder: "ai-interview-platform/resumes",
      resourceType: "raw",
      allowedFormats: ["pdf", "doc", "docx"],
    });

    logger.info("Resume uploaded successfully", {
      publicId: result.public_id,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      format: result.format,
      size: result.bytes,
    };
  } catch (error) {
    logger.error("Resume upload failed", {
      error: error.message,
    });

    throw error;
  }
};

/**
 * Upload a profile image.
 */
const uploadProfileImage = async (file) => {
  try {
    if (!file || !file.buffer) {
      throw new Error("Profile image is required");
    }

    const result = await uploadFile(file.buffer, {
      folder: "ai-interview-platform/profile-images",
      resourceType: "image",
      allowedFormats: ["jpg", "jpeg", "png", "webp"],
    });

    logger.info("Profile image uploaded successfully", {
      publicId: result.public_id,
    });

    return {
      publicId: result.public_id,
      url: result.secure_url,
      format: result.format,
      size: result.bytes,
    };
  } catch (error) {
    logger.error("Profile image upload failed", {
      error: error.message,
    });

    throw error;
  }
};

/**
 * Delete a file from Cloudinary.
 */
const deleteFile = async (publicId, resourceType = "image") => {
  try {
    if (!publicId) {
      throw new Error("Cloudinary public ID is required");
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    logger.info("File deleted from Cloudinary", {
      publicId,
      result: result.result,
    });

    return result;
  } catch (error) {
    logger.error("Cloudinary file deletion failed", {
      publicId,
      error: error.message,
    });

    throw error;
  }
};

module.exports = {
  uploadFile,
  uploadResume,
  uploadProfileImage,
  deleteFile,
};
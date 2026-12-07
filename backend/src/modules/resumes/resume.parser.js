const path = require("path");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const WordExtractor = require("word-extractor");

const wordExtractor = new WordExtractor();

const SUPPORTED_FORMATS = [".pdf", ".doc", ".docx"];

// Initial skill dictionary.
// Expand this as your platform grows.
const SKILL_KEYWORDS = [
  "javascript",
  "typescript",
  "node.js",
  "express.js",
  "react",
  "next.js",
  "mongodb",
  "mysql",
  "postgresql",
  "redis",
  "python",
  "java",
  "c++",
  "html",
  "css",
  "tailwind css",
  "redux",
  "rest api",
  "graphql",
  "git",
  "github",
  "docker",
  "kubernetes",
  "aws",
  "azure",
  "machine learning",
  "artificial intelligence",
  "data analysis",
  "jest",
  "supertest",
  "mongoose",
  "sequelize",
  "prisma",
];

/**
 * Validate file format.
 */
const validateResumeFormat = (fileName) => {
  const extension = path.extname(fileName).toLowerCase();

  if (!SUPPORTED_FORMATS.includes(extension)) {
    const error = new Error("Unsupported resume format");
    error.statusCode = 400;
    throw error;
  }

  return extension;
};

/**
 * Extract text from PDF.
 */
const extractPdfText = async (buffer) => {
  const result = await pdfParse(buffer);

  return result.text || "";
};

/**
 * Extract text from DOCX.
 */
const extractDocxText = async (buffer) => {
  const result = await mammoth.extractRawText({ buffer });

  return result.value || "";
};

/**
 * Extract text from DOC.
 */
const extractDocText = async (buffer) => {
  const document = await wordExtractor.extract(buffer);

  return document.getBody() || "";
};

/**
 * Extract text according to file extension.
 */
const extractResumeText = async (file) => {
  if (!file || !file.buffer || !file.originalname) {
    const error = new Error("Valid resume file is required");
    error.statusCode = 400;
    throw error;
  }

  const extension = validateResumeFormat(file.originalname);

  let extractedText;

  switch (extension) {
    case ".pdf":
      extractedText = await extractPdfText(file.buffer);
      break;

    case ".doc":
      extractedText = await extractDocText(file.buffer);
      break;

    case ".docx":
      extractedText = await extractDocxText(file.buffer);
      break;

    default:
      throw new Error("Unsupported resume format");
  }

  if (!extractedText.trim()) {
    const error = new Error(
      "No readable text found in the uploaded resume"
    );

    error.statusCode = 422;
    throw error;
  }

  return extractedText.trim();
};

/**
 * Extract skills from resume text.
 */
const extractSkills = (text) => {
  const normalizedText = text.toLowerCase();

  return SKILL_KEYWORDS.filter((skill) => {
    const escapedSkill = skill.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const pattern = new RegExp(
      `(^|[^a-z0-9])${escapedSkill}([^a-z0-9]|$)`,
      "i"
    );

    return pattern.test(normalizedText);
  });
};

/**
 * Parse resume.
 */
const parseResume = async (file) => {
  const text = await extractResumeText(file);

  const skills = extractSkills(text);

  return {
    extractedText: text,
    skills,
    parsedAt: new Date(),
  };
};

module.exports = {
  validateResumeFormat,
  extractResumeText,
  extractSkills,
  parseResume,
};
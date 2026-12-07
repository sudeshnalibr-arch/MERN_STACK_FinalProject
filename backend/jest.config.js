module.exports = {
  testEnvironment: "node",

  roots: ["<rootDir>/tests"],

  testMatch: ["**/*.test.js"],

  setupFiles: ["<rootDir>/tests/setupEnv.js"],

  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],

  clearMocks: true,
  restoreMocks: true,

  verbose: true,

  testTimeout: 30000,
};
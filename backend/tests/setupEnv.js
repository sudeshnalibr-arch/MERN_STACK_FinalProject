const path = require("path");
const dotenv = require("dotenv");

const envPath = path.resolve(__dirname, "../.env.test");
process.env.NODE_ENV = "test";
process.env.AI_MODE = "mock";

dotenv.config({
  path: envPath,
   quiet: true,
});
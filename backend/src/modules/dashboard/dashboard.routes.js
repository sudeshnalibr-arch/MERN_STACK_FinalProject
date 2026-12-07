const express = require("express");

const router = express.Router();

const {
  authenticate,
} = require("../../middleware/auth.middleware");

const dashboardController = require("./dashboard.controller");

// Authentication required
router.use(authenticate);

// Get dashboard based on logged-in user's role
router.get(
  "/",
  dashboardController.getDashboard
);

module.exports = router;
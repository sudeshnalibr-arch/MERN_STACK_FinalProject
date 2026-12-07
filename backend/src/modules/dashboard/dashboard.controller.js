const asyncHandler = require("../../utils/asyncHandler");

const dashboardService = require("./dashboard.service");

// GET ROLE-BASED DASHBOARD
const getDashboard = asyncHandler(async (req, res) => {
  const result = await dashboardService.getDashboard(req.user);

  res.status(200).json({
    success: true,
    message: "Dashboard data retrieved successfully.",
    data: result,
  });
});

module.exports = {
  getDashboard,
};
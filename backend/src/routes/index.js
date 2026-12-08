
const express = require("express");
const router = express.Router();

const projectRoutes = require("./projectRoutes");
const testCaseRoutes = require("./testCaseRoutes");
const bugRoutes = require("./bugRoutes");
const dashboardRoutes = require("./dashboardRoutes");

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "QAFlow API is running",
    timestamp: new Date().toISOString(),
  });
});

router.use("/projects", projectRoutes);
router.use("/test-cases", testCaseRoutes);
router.use("/bugs", bugRoutes);
router.use("/dashboard", dashboardRoutes);

module.exports = router;

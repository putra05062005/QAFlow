
const express = require("express");
const router = express.Router();

const {
  getTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  deleteTestCase,
  executeTestCase,
  getExecutionHistory,
} = require("../controllers/testCaseController");

router.get("/", getTestCases);
router.post("/", createTestCase);

router.get("/:id/executions", getExecutionHistory);
router.post("/:id/executions", executeTestCase);

router.get("/:id", getTestCaseById);
router.put("/:id", updateTestCase);
router.delete("/:id", deleteTestCase);

module.exports = router;

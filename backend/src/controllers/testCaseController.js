
const prisma = require("../config/prisma");

const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const VALID_STATUSES = ["NOT_RUN", "PASSED", "FAILED", "BLOCKED"];

const getTestCases = async (req, res) => {
  try {
    const { projectId, status, priority } = req.query;

    const where = {};

    if (projectId !== undefined) {
      const parsedProjectId = Number(projectId);

      if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID",
        });
      }

      where.projectId = parsedProjectId;
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid test status",
        });
      }
      where.status = status;
    }

    if (priority !== undefined) {
      if (!VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid test priority",
        });
      }
      where.priority = priority;
    }

    const testCases = await prisma.testCase.findMany({
      where,
      include: {
        project: {
          select: { id: true, name: true },
        },
        executions: {
          orderBy: { executedAt: "desc" },
          take: 1,
        },
        _count: {
          select: { executions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      count: testCases.length,
      data: testCases,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve test cases",
      error: error.message,
    });
  }
};

const getTestCaseById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid test case ID",
      });
    }

    const testCase = await prisma.testCase.findUnique({
      where: { id },
      include: {
        project: true,
        executions: {
          orderBy: { executedAt: "desc" },
        },
        bugs: true,
      },
    });

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: testCase,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve test case",
      error: error.message,
    });
  }
};

const createTestCase = async (req, res) => {
  try {
    const {
      title,
      description,
      preconditions,
      steps,
      expectedResult,
      priority,
      projectId,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof steps !== "string" ||
      !steps.trim() ||
      typeof expectedResult !== "string" ||
      !expectedResult.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, steps, and expected result are required",
      });
    }

    const parsedProjectId = Number(projectId);

    if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid project ID is required",
      });
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test priority",
      });
    }

    const project = await prisma.project.findUnique({
      where: { id: parsedProjectId },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const testCase = await prisma.testCase.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        preconditions: preconditions?.trim() || null,
        steps: steps.trim(),
        expectedResult: expectedResult.trim(),
        priority: priority || "MEDIUM",
        projectId: parsedProjectId,
      },
      include: {
        project: {
          select: { id: true, name: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Test case created successfully",
      data: testCase,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create test case",
      error: error.message,
    });
  }
};

const updateTestCase = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid test case ID",
      });
    }

    const {
      title,
      description,
      preconditions,
      steps,
      expectedResult,
      priority,
    } = req.body;

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title cannot be empty",
      });
    }

    if (
      steps !== undefined &&
      (typeof steps !== "string" || !steps.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Steps cannot be empty",
      });
    }

    if (
      expectedResult !== undefined &&
      (typeof expectedResult !== "string" || !expectedResult.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Expected result cannot be empty",
      });
    }

    if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid test priority",
      });
    }

    const existing = await prisma.testCase.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    const data = {};

    if (title !== undefined) data.title = title.trim();
    if (description !== undefined) {
      data.description = typeof description === "string"
        ? description.trim()
        : null;
    }
    if (preconditions !== undefined) {
      data.preconditions = typeof preconditions === "string"
        ? preconditions.trim()
        : null;
    }
    if (steps !== undefined) data.steps = steps.trim();
    if (expectedResult !== undefined) {
      data.expectedResult = expectedResult.trim();
    }
    if (priority !== undefined) data.priority = priority;

    const testCase = await prisma.testCase.update({
      where: { id },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Test case updated successfully",
      data: testCase,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update test case",
      error: error.message,
    });
  }
};

const deleteTestCase = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid test case ID",
      });
    }

    const existing = await prisma.testCase.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    await prisma.testCase.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Test case deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete test case",
      error: error.message,
    });
  }
};

// Record a test execution and update the test case's current status.
const executeTestCase = async (req, res) => {
  try {
    const testCaseId = Number(req.params.id);
    const { status, actualResult, notes, executedBy } = req.body;

    if (!Number.isInteger(testCaseId) || testCaseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid test case ID",
      });
    }

    if (!VALID_STATUSES.includes(status) || status === "NOT_RUN") {
      return res.status(400).json({
        success: false,
        message: "Execution status must be PASSED, FAILED, or BLOCKED",
      });
    }

    const testCase = await prisma.testCase.findUnique({
      where: { id: testCaseId },
    });

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const execution = await tx.testExecution.create({
        data: {
          testCaseId,
          status,
          actualResult: actualResult?.trim() || null,
          notes: notes?.trim() || null,
          executedBy: executedBy?.trim() || null,
        },
      });

      const updatedTestCase = await tx.testCase.update({
        where: { id: testCaseId },
        data: { status },
      });

      return { execution, testCase: updatedTestCase };
    });

    return res.status(201).json({
      success: true,
      message: "Test execution recorded successfully",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to execute test case",
      error: error.message,
    });
  }
};

const getExecutionHistory = async (req, res) => {
  try {
    const testCaseId = Number(req.params.id);

    if (!Number.isInteger(testCaseId) || testCaseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid test case ID",
      });
    }

    const testCase = await prisma.testCase.findUnique({
      where: { id: testCaseId },
    });

    if (!testCase) {
      return res.status(404).json({
        success: false,
        message: "Test case not found",
      });
    }

    const executions = await prisma.testExecution.findMany({
      where: { testCaseId },
      orderBy: { executedAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      count: executions.length,
      data: executions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve execution history",
      error: error.message,
    });
  }
};

module.exports = {
  getTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  deleteTestCase,
  executeTestCase,
  getExecutionHistory,
};

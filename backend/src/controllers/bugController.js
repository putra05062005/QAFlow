
const prisma = require("../config/prisma");

const VALID_SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const VALID_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

const getBugs = async (req, res) => {
  try {
    const { projectId, severity, status } = req.query;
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

    if (severity !== undefined) {
      if (!VALID_SEVERITIES.includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid bug severity",
        });
      }
      where.severity = severity;
    }

    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid bug status",
        });
      }
      where.status = status;
    }

    const bugs = await prisma.bugReport.findMany({
      where,
      include: {
        project: {
          select: { id: true, name: true },
        },
        testCase: {
          select: { id: true, title: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      count: bugs.length,
      data: bugs,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve bug reports",
      error: error.message,
    });
  }
};

const getBugById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await prisma.bugReport.findUnique({
      where: { id },
      include: {
        project: true,
        testCase: true,
      },
    });

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug report not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: bug,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve bug report",
      error: error.message,
    });
  }
};

const createBug = async (req, res) => {
  try {
    const {
      title,
      description,
      severity,
      status,
      stepsToReproduce,
      expectedResult,
      actualResult,
      projectId,
      testCaseId,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Bug title and description are required",
      });
    }

    const parsedProjectId = Number(projectId);

    if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid project ID is required",
      });
    }

    if (severity !== undefined && !VALID_SEVERITIES.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug severity",
      });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug status",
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

    let parsedTestCaseId = null;

    if (testCaseId !== undefined && testCaseId !== null) {
      parsedTestCaseId = Number(testCaseId);

      if (!Number.isInteger(parsedTestCaseId) || parsedTestCaseId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid test case ID",
        });
      }

      const testCase = await prisma.testCase.findUnique({
        where: { id: parsedTestCaseId },
      });

      if (!testCase || testCase.projectId !== parsedProjectId) {
        return res.status(400).json({
          success: false,
          message: "Test case does not belong to this project",
        });
      }
    }

    const bug = await prisma.bugReport.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        severity: severity || "MEDIUM",
        status: status || "OPEN",
        stepsToReproduce: stepsToReproduce?.trim() || null,
        expectedResult: expectedResult?.trim() || null,
        actualResult: actualResult?.trim() || null,
        projectId: parsedProjectId,
        testCaseId: parsedTestCaseId,
      },
      include: {
        project: {
          select: { id: true, name: true },
        },
        testCase: {
          select: { id: true, title: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Bug report created successfully",
      data: bug,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create bug report",
      error: error.message,
    });
  }
};

const updateBug = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const {
      title,
      description,
      severity,
      status,
      stepsToReproduce,
      expectedResult,
      actualResult,
    } = req.body;

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Bug title cannot be empty",
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || !description.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Bug description cannot be empty",
      });
    }

    if (severity !== undefined && !VALID_SEVERITIES.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug severity",
      });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug status",
      });
    }

    const existing = await prisma.bugReport.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Bug report not found",
      });
    }

    const data = {};

    if (title !== undefined) data.title = title.trim();
    if (description !== undefined) data.description = description.trim();
    if (severity !== undefined) data.severity = severity;
    if (status !== undefined) data.status = status;

    if (stepsToReproduce !== undefined) {
      data.stepsToReproduce =
        typeof stepsToReproduce === "string"
          ? stepsToReproduce.trim()
          : null;
    }

    if (expectedResult !== undefined) {
      data.expectedResult =
        typeof expectedResult === "string"
          ? expectedResult.trim()
          : null;
    }

    if (actualResult !== undefined) {
      data.actualResult =
        typeof actualResult === "string"
          ? actualResult.trim()
          : null;
    }

    const bug = await prisma.bugReport.update({
      where: { id },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Bug report updated successfully",
      data: bug,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update bug report",
      error: error.message,
    });
  }
};

const deleteBug = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const existing = await prisma.bugReport.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Bug report not found",
      });
    }

    await prisma.bugReport.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Bug report deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete bug report",
      error: error.message,
    });
  }
};

module.exports = {
  getBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
};

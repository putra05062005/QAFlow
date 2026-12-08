
const prisma = require("../config/prisma");

const getDashboardOverview = async (req, res) => {
  try {
    const { projectId } = req.query;
    const where = {};
    const bugWhere = {};

    if (projectId !== undefined) {
      const parsedProjectId = Number(projectId);

      if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID",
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

      where.projectId = parsedProjectId;
      bugWhere.projectId = parsedProjectId;
    }

    const [
      totalProjects,
      totalTestCases,
      passedTests,
      failedTests,
      blockedTests,
      notRunTests,
      totalBugs,
      openBugs,
      inProgressBugs,
      resolvedBugs,
      closedBugs,
      criticalBugs,
      recentBugs,
      recentExecutions,
    ] = await Promise.all([
      projectId === undefined
        ? prisma.project.count()
        : Promise.resolve(1),

      prisma.testCase.count({ where }),

      prisma.testCase.count({
        where: { ...where, status: "PASSED" },
      }),

      prisma.testCase.count({
        where: { ...where, status: "FAILED" },
      }),

      prisma.testCase.count({
        where: { ...where, status: "BLOCKED" },
      }),

      prisma.testCase.count({
        where: { ...where, status: "NOT_RUN" },
      }),

      prisma.bugReport.count({ where: bugWhere }),

      prisma.bugReport.count({
        where: { ...bugWhere, status: "OPEN" },
      }),

      prisma.bugReport.count({
        where: { ...bugWhere, status: "IN_PROGRESS" },
      }),

      prisma.bugReport.count({
        where: { ...bugWhere, status: "RESOLVED" },
      }),

      prisma.bugReport.count({
        where: { ...bugWhere, status: "CLOSED" },
      }),

      prisma.bugReport.count({
        where: {
          ...bugWhere,
          severity: "CRITICAL",
          status: { in: ["OPEN", "IN_PROGRESS"] },
        },
      }),

      prisma.bugReport.findMany({
        where: bugWhere,
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          project: {
            select: { id: true, name: true },
          },
        },
      }),

      prisma.testExecution.findMany({
        where: projectId === undefined
          ? {}
          : {
              testCase: {
                projectId: Number(projectId),
              },
            },
        take: 5,
        orderBy: { executedAt: "desc" },
        include: {
          testCase: {
            select: {
              id: true,
              title: true,
              project: {
                select: { id: true, name: true },
              },
            },
          },
        },
      }),
    ]);

    const executedTests = passedTests + failedTests + blockedTests;

    const passRate = executedTests > 0
      ? Number(((passedTests / executedTests) * 100).toFixed(2))
      : 0;

    return res.status(200).json({
      success: true,
      message: "Dashboard overview retrieved successfully",
      data: {
        summary: {
          totalProjects,
          totalTestCases,
          totalBugs,
        },
        testExecution: {
          passed: passedTests,
          failed: failedTests,
          blocked: blockedTests,
          notRun: notRunTests,
          executed: executedTests,
          passRate,
        },
        bugStatistics: {
          open: openBugs,
          inProgress: inProgressBugs,
          resolved: resolvedBugs,
          closed: closedBugs,
          critical: criticalBugs,
        },
        recentBugs,
        recentExecutions,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardOverview,
};

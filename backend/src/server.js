require("dotenv").config();

const app = require("./app");
const connectDatabase = require("./config/database");
const prisma = require("./config/prisma");

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log(`QAFlow API running at http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    const shutdown = async () => {
      console.log("Shutting down QAFlow server...");

      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start QAFlow:", error);
    process.exit(1);
  }
};

startServer();
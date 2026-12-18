import express from "express";
import { fileURLToPath } from "node:url";
import { createUsageRepository } from "./repositories/usage.repository.js";
import { createUsageRouter } from "./routes/usage.routes.js";
import { apiNotFound, errorHandler } from "./middleware/errorHandler.js";

export function createApp(raw) {
  const app = express();

  const repository = createUsageRepository(raw);

  // Make the repository accessible to controllers
  app.locals.usageRepository = repository;

  app.use("/api", createUsageRouter(repository));

  app.use("/api", apiNotFound);

  app.use(
    express.static(fileURLToPath(new URL("../frontend/dist", import.meta.url))),
  );

  app.use(errorHandler);

  return app;
}

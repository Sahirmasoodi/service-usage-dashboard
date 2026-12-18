import { Router } from "express";

import {
  getMetadata,
  getUsage,
  getDashboard,
} from "../controllers/usage.controller.js";

import { validateUsageFilters } from "../middleware/validateUsageFilters.js";

export const createUsageRouter = (repository) => {
  const router = Router();

  const validate = validateUsageFilters(repository.getMetadata());

  router.get("/metadata", getMetadata);
  router.get("/usage", validate, getUsage);
  router.get("/dashboard", validate, getDashboard);

  return router;
};

import { filterRecords } from "../services/usage.service.js";
import { dashboard } from "../services/analytics.service.js";

export const getMetadata = (req, res, next) => {
  try {
    const repository = req.app.locals.usageRepository;

    const metadata = repository.getMetadata();

    return res.status(200).json(metadata);
  } catch (error) {
    next(error);
  }
};

export const getUsage = (req, res, next) => {
  try {
    const repository = req.app.locals.usageRepository;

    const records = repository.getRecords();

    const data = filterRecords(records, req.filters);

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

export const getDashboard = (req, res, next) => {
  try {
    const repository = req.app.locals.usageRepository;

    const records = repository.getRecords();
    const metadata = repository.getMetadata();

    const data = dashboard(records, req.filters, metadata);

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
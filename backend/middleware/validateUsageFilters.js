import { validDate } from '../utils/dates.js';

export function validateUsageFilters(metadata) {
  return (req, res, next) => {
    const {
      service = 'all',
      startDate = metadata.startDate,
      endDate = metadata.endDate,
      search = '',
    } = req.query;

    const allStrings = [service, startDate, endDate, search].every(value => typeof value === 'string');
    const serviceValid = service === 'all' || metadata.services.includes(service);
    const rangeValid = validDate(startDate) && validDate(endDate) &&
      startDate <= endDate && startDate >= metadata.startDate && endDate <= metadata.endDate;

    if (!allStrings || !serviceValid || !rangeValid) {
      return res.status(400).json({ error: 'Choose a valid service and date range within the dataset.' });
    }

    req.filters = { service, startDate, endDate, search };
    next();
  };
}

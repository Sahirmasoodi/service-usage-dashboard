import { readFileSync } from 'node:fs';
import { cleanData } from '../services/dataCleaning.service.js';

export function loadUsageData() {
  return JSON.parse(readFileSync(new URL('../data/service-usage.json', import.meta.url), 'utf8'));
}

// Clean the source once, keeping raw-file access separate from analytics and HTTP.
export function createUsageRepository(raw = loadUsageData()) {
  const { records, issues } = cleanData(raw);
  const dates = records.map(record => record.date).sort();
  const metadata = {
    services: [...new Set(records.map(record => record.service))].sort(),
    startDate: dates[0],
    endDate: dates.at(-1),
    qualityIssues: issues,
  };

  return {
    getRecords: () => records,
    getMetadata: () => metadata,
  };
}

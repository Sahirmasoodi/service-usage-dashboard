import { daysBetween } from "../utils/dates.js";
import { filterRecords } from "./usage.service.js";

export function summarize(records) {
  const totals = records.reduce(
    (a, r) => {
      a.requests += r.requests;
      a.errors += r.errors;
      if (r.cost_usd !== null) {
        a.costCents += Math.round(r.cost_usd * 100);
        a.costCount++;
      }
      if (r.p95_ms !== null) {
        a.latencySum += r.p95_ms;
        a.latencyCount++;
      }
      return a;
    },
    {
      requests: 0,
      errors: 0,
      costCents: 0,
      costCount: 0,
      latencySum: 0,
      latencyCount: 0,
    },
  );
  return {
    requests: totals.requests,
    errors: totals.errors,
    errorRate: totals.requests ? (totals.errors / totals.requests) * 100 : null,
    cost: totals.costCount ? totals.costCents / 100 : null,
    averageDailyP95: totals.latencyCount
      ? totals.latencySum / totals.latencyCount
      : null,
    missingCosts: records.length - totals.costCount,
    missingLatency: records.length - totals.latencyCount,
    recordCount: records.length,
  };
}
export function dashboard(records, filters, metadata) {
  const selected = filterRecords(records, filters);
  const serviceNames = metadata.services.filter(
    (s) =>
      (!filters.service ||
        filters.service === "all" ||
        s === filters.service) &&
      (!filters.search || s.includes(filters.search.toLowerCase().trim())),
  );
  const days = daysBetween(
    filters.startDate ?? metadata.startDate,
    filters.endDate ?? metadata.endDate,
  );
  const services = serviceNames
    .map((service) => {
      const rows = selected.filter((r) => r.service === service);
      const observed = new Set(rows.map((r) => r.date));
      let trend = null;
      if (days.length >= 14) {
        const recent = days.slice(-7),
          prior = days.slice(-14, -7);
        // Don't compare incomplete weeks.
        if ([...recent, ...prior].every((day) => observed.has(day))) {
          const current = summarize(
            rows.filter((r) => recent.includes(r.date)),
          ).errorRate;
          const previous = summarize(
            rows.filter((r) => prior.includes(r.date)),
          ).errorRate;
          if (current !== null && previous !== null)
            trend = { current, previous, change: current - previous };
        }
      }
      return {
        service,
        ...summarize(rows),
        missingDays: days.length - observed.size,
        trend,
      };
    })
    .sort((a, b) => (b.errorRate ?? -1) - (a.errorRate ?? -1));
  const daily = days.map((date) => {
    const rows = selected.filter((r) => r.date === date);
    const summary = summarize(rows);
    return {
      date,
      ...summary,
      requests: rows.length ? summary.requests : null,
      missingServices:
        serviceNames.length - new Set(rows.map((r) => r.service)).size,
    };
  });
  const missingDays = services.reduce((sum, r) => sum + r.missingDays, 0);
  const insights = services
    .filter((s) => s.trend && s.trend.change >= 0.1)
    .sort((a, b) => b.trend.change - a.trend.change);
  return {
    summary: { ...summarize(selected), missingDays },
    services,
    daily,
    insights,
    filters,
    expectedRecords: serviceNames.length * days.length,
  };
}

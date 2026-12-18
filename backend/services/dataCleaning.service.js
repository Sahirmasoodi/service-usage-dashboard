import { validDate } from "../utils/dates.js";

const validNumber = (value) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;
const key = (r) => JSON.stringify([r.date, r.service, r.region]);
const fields = [
  "date",
  "service",
  "region",
  "requests",
  "errors",
  "p95_ms",
  "cost_usd",
];
const fingerprint = (r) => JSON.stringify(fields.map((f) => r[f]));
export function cleanData(raw) {
  const issues = [];
  const groups = new Map();
  const report = (type, r, detail) =>
    issues.push({
      type,
      date: r.date ?? null,
      service: r.service ?? null,
      detail,
    });
  for (const row of raw) {
    if (!row || typeof row !== "object") {
      report("invalid-row", {}, "Not an object; excluded.");
      continue;
    }
    const { date, service, region, requests, errors, p95_ms, cost_usd } = row;
    if (
      !validDate(date) ||
      typeof service !== "string" ||
      !service.trim() ||
      typeof region !== "string" ||
      !region.trim() ||
      !Number.isSafeInteger(requests) ||
      requests < 0 ||
      !Number.isSafeInteger(errors) ||
      errors < 0 ||
      errors > requests
    ) {
      report(
        "invalid-row",
        row,
        "Invalid identifiers or request/error counts; excluded.",
      );
      continue;
    }
    const r = {
      date,
      service: service.trim().toLowerCase(),
      region: region.trim(),
      requests,
      errors,
      p95_ms,
      cost_usd,
    };
    const entry = { r, canonical: service === r.service };
    if (!groups.has(key(r))) groups.set(key(r), []);
    groups.get(key(r)).push(entry);
  }
  const records = [];
  for (const entries of groups.values()) {
    const unique = new Map();
    for (const entry of entries) {
      const id = fingerprint(entry.r);
      if (unique.has(id)) {
        report("duplicate", entry.r, "Identical normalized record removed.");
        if (entry.canonical) unique.set(id, entry);
      } else unique.set(id, entry);
    }
    const candidates = [...unique.values()];
    const canonical = candidates.filter((c) => c.canonical);
    const chosen =
      candidates.length === 1
        ? candidates[0]
        : canonical.length === 1
          ? canonical[0]
          : null;
    if (candidates.length > 1) {
      report(
        "conflict",
        candidates[0].r,
        chosen
          ? "Conflicting case variant excluded; retained the single canonical-name record. Confirm with source owner."
          : "Conflicting records excluded; cannot determine the correct one.",
      );
    }
    if (!chosen) continue;
    const r = chosen.r;
    if (!validNumber(r.p95_ms)) {
      r.p95_ms = null;
      report(
        "missing-latency",
        r,
        "Latency unavailable; excluded from latency averages.",
      );
    }
    if (!validNumber(r.cost_usd)) {
      r.cost_usd = null;
      report(
        "invalid-cost",
        r,
        "Negative or invalid cost omitted pending billing verification.",
      );
    }
    records.push(r);
  }
  records.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.service.localeCompare(b.service),
  );
  return { records, issues };
}

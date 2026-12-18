import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanData } from "../services/dataCleaning.service.js";
import { summarize, dashboard } from "../services/analytics.service.js";
import { filterRecords } from "../services/usage.service.js";
import { createApp } from "../app.js";

const record = {
  date: "2026-10-01",
  service: "auth-api",
  region: "ap-south-1",
  requests: 100,
  errors: 5,
  p95_ms: 80,
  cost_usd: 1.25,
};

test("removes identical duplicates and preserves unknown numeric fields", () => {
  const { records, issues } = cleanData([
    record,
    { ...record },
    { ...record, date: "2026-10-02", p95_ms: null, cost_usd: -2 },
  ]);
  assert.equal(records.length, 2);
  assert.equal(records[1].p95_ms, null);
  assert.equal(records[1].cost_usd, null);
  assert.deepEqual(
    issues.map((i) => i.type),
    ["duplicate", "missing-latency", "invalid-cost"],
  );
  assert.equal(summarize(records).cost, 1.25);
  assert.equal(summarize(records).missingCosts, 1);
});

test("error rate is weighted by requests, not a mean of percentages", () => {
  const totals = summarize([record, { ...record, requests: 900, errors: 9 }]);
  assert.ok(Math.abs(totals.errorRate - 1.4) < 1e-10);
  assert.equal(summarize([]).errorRate, null);
  assert.equal(summarize([]).cost, null);
});

test("supplied file has one duplicate, one conflicting record and one missing service-day", () => {
  const raw = JSON.parse(
    readFileSync(
      new URL("../data/service-usage.json", import.meta.url),
      "utf8",
    ),
  );
  const { records, issues } = cleanData(raw);
  assert.equal(raw.length, 241);
  assert.equal(records.length, 239);
  assert.equal(issues.length, 5);
  const metadata = {
    services: [...new Set(records.map((r) => r.service))],
    startDate: "2026-10-01",
    endDate: "2026-10-30",
  };
  const data = dashboard(records, {}, metadata);
  assert.equal(data.expectedRecords, 240);
  assert.equal(data.summary.missingDays, 1);
  assert.equal(
    data.services.find((s) => s.service === "web-gateway").missingDays,
    1,
  );
  assert.equal(
    data.services.find((s) => s.service === "web-gateway").trend,
    null,
  );
  assert.equal(data.insights[0].service, "search");
  assert.equal(filterRecords(records, { service: "payments-api" }).length, 30);
});

test("API rejects reversed dates and returns filtered data", async () => {
  const server = createApp().listen(0);
  try {
    const { port } = server.address();
    const base = "http://127.0.0.1:" + port;
    const invalid = await fetch(
      base + "/api/dashboard?startDate=2026-10-20&endDate=2026-10-01",
    );
    assert.equal(invalid.status, 400);
    const result = await fetch(
      base +
        "/api/dashboard?service=auth-api&startDate=2026-10-01&endDate=2026-10-01",
    );
    assert.equal(result.status, 200);
    const data = await result.json();
    assert.equal(data.summary.requests, 179502);
    assert.equal(data.summary.cost, 39.13);
    assert.equal(data.services.length, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("metadata, usage, dashboard, and API fallback use the same repository", async () => {
  const server = createApp().listen(0);
  try {
    const base = "http://127.0.0.1:" + server.address().port;
    const metadata = await (await fetch(base + "/api/metadata")).json();
    assert.equal(metadata.services.length, 8);
    assert.equal(metadata.qualityIssues.length, 5);
    assert.equal(metadata.startDate, "2026-10-01");
    assert.equal(metadata.endDate, "2026-10-30");

    const usage = await (
      await fetch(base + "/api/usage?search=PAYMENTS")
    ).json();
    assert.equal(usage.length, 30);
    assert.ok(usage.every((record) => record.service === "payments-api"));

    const result = await (await fetch(base + "/api/dashboard")).json();
    assert.equal(result.summary.requests, 44229319);
    assert.equal(result.summary.errors, 167518);
    assert.equal(result.summary.cost, 16713.25);
    assert.equal(result.summary.recordCount, 239);

    const unknown = await fetch(base + "/api/unknown");
    assert.equal(unknown.status, 404);
    assert.deepEqual(await unknown.json(), { error: "Endpoint not found" });

    const invalid = await fetch(
      base + "/api/usage?service=auth-api&service=search",
    );
    assert.equal(invalid.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

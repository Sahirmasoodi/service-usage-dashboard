export function filterRecords(
  records,
  { service, startDate, endDate, search } = {},
) {
  return records.filter(
    (r) =>
      (!service || service === "all" || r.service === service) &&
      (!startDate || r.date >= startDate) &&
      (!endDate || r.date <= endDate) &&
      (!search || r.service.includes(search.toLowerCase().trim())),
  );
}

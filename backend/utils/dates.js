export const validDate = value => typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

export function daysBetween(start, end) {
  if (!start || !end || start > end) return [];
  const days = [];
  for (let date = new Date(start); date <= new Date(end); date.setUTCDate(date.getUTCDate()+1)) {
    days.push(date.toISOString().slice(0,10));
  }
  return days;
}

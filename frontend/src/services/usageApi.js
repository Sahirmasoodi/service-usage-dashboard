import { getJSON } from "./http.js";

export function getMetadata(signal) {
  return getJSON("/api/metadata", signal);
}

export function getDashboard(filters, signal) {
  const query = new URLSearchParams(filters);
  return getJSON("/api/dashboard?" + query, signal);
}

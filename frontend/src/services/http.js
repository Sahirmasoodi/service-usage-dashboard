// The Vite proxy and production Express server both expose /api.
export async function getJSON(path, signal) {
  const response = await fetch(path, { signal });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

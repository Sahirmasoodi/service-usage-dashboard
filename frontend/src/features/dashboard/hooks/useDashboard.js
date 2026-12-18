import { useEffect, useState } from "react";
import { getMetadata, getDashboard } from "../../../services/usageApi.js";

const initialFilters = {
  service: "all",
  startDate: "",
  endDate: "",
  search: "",
};

function defaultFilters(metadata) {
  return {
    ...initialFilters,
    startDate: metadata.startDate,
    endDate: metadata.endDate,
  };
}

export default function useDashboard() {
  const [metadata, setMetadata] = useState(null);
  const [filters, setFilters] = useState(initialFilters);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (metadata) return;
    const controller = new AbortController();

    async function loadMetadata() {
      try {
        const result = await getMetadata(controller.signal);
        if (controller.signal.aborted) return;
        setFilters(defaultFilters(result));
        setMetadata(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
          setLoading(false);
        }
      }
    }

    loadMetadata();
    return () => controller.abort();
  }, [metadata, attempt]);

  useEffect(() => {
    if (!metadata || !filters.startDate || !filters.endDate) return;
    const controller = new AbortController();
    setError("");
    setLoading(true);

    async function loadDashboard() {
      try {
        const result = await getDashboard(filters, controller.signal);
        if (controller.signal.aborted) return;
        setData(result);
        setLoading(false);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [metadata, filters, attempt]);

  function updateFilter(key, value) {
    setFilters((current) => ({
      ...current,
      [key]: value,
      ...(key === "startDate" && value > current.endDate
        ? { endDate: value }
        : {}),
      ...(key === "endDate" && value < current.startDate
        ? { startDate: value }
        : {}),
    }));
  }

  function resetFilters() {
    if (metadata) setFilters(defaultFilters(metadata));
  }

  function selectService(service) {
    setFilters((current) => ({ ...current, service, search: "" }));
  }

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((current) => current + 1);
  }

  return {
    metadata,
    filters,
    data,
    error,
    loading,
    updateFilter,
    resetFilters,
    selectService,
    retry,
  };
}

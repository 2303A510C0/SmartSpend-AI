
const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE = (
  configuredApiBase || "http://127.0.0.1:5000"
).replace(/\/+$/, "");

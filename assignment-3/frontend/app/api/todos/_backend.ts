export function getConfiguredBackendApiUrl() {
  const configuredBackendApiUrl = process.env.BACKEND_API_URL;

  if (!configuredBackendApiUrl) {
    throw new Error("BACKEND_API_URL environment variable is required");
  }

  return configuredBackendApiUrl.replace(/\/$/, "");
}

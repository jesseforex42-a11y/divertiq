// Runtime API endpoint configuration.
// When hosted on GitHub Pages without an external Cloud Run URL, DivertIQ
// automatically uses the identical deterministic ESM engine (engine-browser.mjs)
// and displays "Deterministic Local Engine" so every calculation works with 0% downtime.
export const DIVERTIQ_CONFIG = {
  apiBaseUrl:
    typeof window !== "undefined" && window.location.hostname === "localhost"
      ? ""
      : typeof window !== "undefined" && window.location.hostname === "127.0.0.1"
        ? ""
        : "https://divertiq-api-2xae7isffa-uw.a.run.app",
  defaultScenarioId: "hospital-cafeteria",
  requestTimeoutMs: 2500,
};

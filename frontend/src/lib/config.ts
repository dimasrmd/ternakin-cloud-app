/**
 * Modul Konfigurasi Front-End Ternakin (Twelve-Factor App — Factor III: Config).
 *
 * Seluruh parameter konfigurasi yang bervariasi antar lingkungan (development,
 * staging, production) dibaca terpusat dari `import.meta.env` (Vite env vars)
 * sehingga tidak tersebar atau ditulis hardcode di komponen aplikasi.
 */

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === "") return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return fallback;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value || !value.trim()) return fallback;
  const parsed = Number.parseInt(value.trim(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim();

export const appConfig = Object.freeze({
  appName: (import.meta.env.VITE_APP_NAME ?? "Ternakin").trim() || "Ternakin",
  appEnv: (import.meta.env.VITE_APP_ENV ?? import.meta.env.MODE ?? "development").trim(),
  appVersion: (import.meta.env.VITE_APP_VERSION ?? "1.0.0").trim(),
  hasExplicitApiBaseUrl: rawApiBaseUrl.length > 0,
  apiBaseUrl: (rawApiBaseUrl || "http://localhost:8000").replace(/\/+$/, ""),
  apiTimeoutMs: parsePositiveInt(import.meta.env.VITE_API_TIMEOUT_MS, 10000),
  enableStandaloneFallback: parseBoolean(
    import.meta.env.VITE_ENABLE_STANDALONE_FALLBACK,
    true
  ),
  authStorageKey:
    (import.meta.env.VITE_AUTH_STORAGE_KEY ?? "ternakin_auth_session").trim() ||
    "ternakin_auth_session",
  localUsersKey:
    (import.meta.env.VITE_LOCAL_USERS_KEY ?? "ternakin_local_users").trim() ||
    "ternakin_local_users",
  demoEmail: (import.meta.env.VITE_DEMO_EMAIL ?? "hello@gmail.com").trim(),
  demoPassword: import.meta.env.VITE_DEMO_PASSWORD ?? "password123",
});

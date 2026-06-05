export const RACTYSH_PORTS = {
  web: 3000,
  admin: 3001,
  api: 5000
} as const;

export function apiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || process.env.INTERNAL_API_URL || "http://localhost:5000";
}

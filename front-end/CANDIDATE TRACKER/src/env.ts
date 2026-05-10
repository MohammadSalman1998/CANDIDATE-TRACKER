/**
 * Environment helpers for the frontend.
 *
 * Vite exposes env vars via `import.meta.env` and requires the `VITE_` prefix.
 */
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

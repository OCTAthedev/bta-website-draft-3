export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Prefixes root-relative static asset or anchor URLs with the configured
 * Next.js `basePath` (used when deployed under a GitHub Pages subpath).
 */
export function withBasePath(path: string): string {
  if (!path || !path.startsWith('/')) return path;
  if (!BASE_PATH) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}

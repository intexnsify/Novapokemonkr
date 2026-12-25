/** Never send customer submissions/telemetry from code previews to the production database. */
export function isNonProductionPreview(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, search } = window.location;
  return import.meta.env?.DEV || hostname === 'localhost' || hostname === '127.0.0.1'
    || /--[^.]+\.netlify\.app$/i.test(hostname)
    || new URLSearchParams(search).get('preview') === 'draft';
}

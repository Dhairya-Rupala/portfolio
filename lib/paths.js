export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

// Prefix root-relative URLs ("/foo") with the deploy base path.
export function withBase(url) {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return url
  if (basePath && url.startsWith(basePath + '/')) return url
  return basePath + url
}

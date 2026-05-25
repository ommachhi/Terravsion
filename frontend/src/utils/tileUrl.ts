export function appendCacheBustParam(url: string, cacheKey: string | number) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}t=${encodeURIComponent(String(cacheKey))}`;
}

// "Does this file exist?" — shared by images (and sounds later). Vite answers missing public files with
// index.html (200), so we check the content type, not just the status. Each URL is checked once per page
// load (a "negative cache" too: missing files aren't re-checked). Reload the page after adding files.

const checks = new Map<string, Promise<boolean>>();

/** True if `url` exists and its content type starts with `typePrefix` (e.g. "image/", "audio/"). */
export function isAvailable(url: string, typePrefix: string): Promise<boolean> {
  const key = `${typePrefix} ${url}`;
  let check = checks.get(key);
  if (!check) {
    check = fetch(url, { method: "HEAD" })
      .then((res) => res.ok && (res.headers.get("content-type") ?? "").startsWith(typePrefix))
      .catch(() => false);
    checks.set(key, check);
  }
  return check;
}

/** The first URL that exists with that content type, or null. */
export async function firstAvailable(urls: readonly string[], typePrefix: string): Promise<string | null> {
  for (const url of urls) if (await isAvailable(url, typePrefix)) return url;
  return null;
}

/** Tests only: forget every result. */
export function clearAssetProbeCache(): void {
  checks.clear();
}

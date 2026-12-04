export interface TabMeta {
  id: string;
  slug: string;
  title: string;
  file: string;
  hash: string;
  bytes: number;
}

export interface Manifest {
  title: string;
  version: string;
  tabs: TabMeta[];
}

let manifestCache: Manifest | null = null;
const tabCache = new Map<string, string>();

export async function fetchManifest(force = false): Promise<Manifest> {
  if (manifestCache && !force) return manifestCache;
  const res = await fetch('/content/manifest.json', { cache: 'no-store' });
  if (!res.ok) throw new Error(`manifest.json: HTTP ${res.status}`);
  manifestCache = (await res.json()) as Manifest;
  return manifestCache;
}

export async function fetchTabMarkdown(tab: TabMeta): Promise<string> {
  const cached = tabCache.get(tab.file);
  if (cached !== undefined) return cached;
  const res = await fetch(`/content/${tab.file}`);
  if (!res.ok) throw new Error(`${tab.file}: HTTP ${res.status}`);
  const md = await res.text();
  tabCache.set(tab.file, md);
  return md;
}

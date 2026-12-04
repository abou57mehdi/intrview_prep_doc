import MiniSearch from 'minisearch';
import { fetchTabMarkdown, type Manifest } from './content';
import { splitSections, stripMarkdown } from './markdown';

export interface SearchDoc {
  /** `${slug}#${secId}` */
  id: string;
  slug: string;
  secId: string;
  tabTitle: string;
  heading: string;
  text: string;
}

export type SearchHit = SearchDoc & { score: number };

let indexPromise: Promise<MiniSearch<SearchDoc>> | null = null;
let indexedVersion: string | null = null;

export function buildIndex(manifest: Manifest): Promise<MiniSearch<SearchDoc>> {
  if (indexPromise && indexedVersion === manifest.version) return indexPromise;
  indexedVersion = manifest.version;
  indexPromise = (async () => {
    const docs: SearchDoc[] = [];
    for (const tab of manifest.tabs) {
      const md = await fetchTabMarkdown(tab);
      for (const sec of splitSections(md)) {
        docs.push({
          id: `${tab.slug}#${sec.id || 'top'}`,
          slug: tab.slug,
          secId: sec.id,
          tabTitle: tab.title,
          heading: sec.heading ?? tab.title,
          text: stripMarkdown(sec.body).slice(0, 2000),
        });
      }
    }
    const mini = new MiniSearch<SearchDoc>({
      fields: ['heading', 'text', 'tabTitle'],
      storeFields: ['slug', 'secId', 'tabTitle', 'heading', 'text'],
      searchOptions: {
        prefix: true,
        fuzzy: 0.15,
        boost: { heading: 3, tabTitle: 2 },
      },
    });
    mini.addAll(docs);
    return mini;
  })();
  return indexPromise;
}

export async function searchNotes(manifest: Manifest, query: string): Promise<SearchHit[]> {
  const index = await buildIndex(manifest);
  return index.search(query).slice(0, 30) as unknown as SearchHit[];
}

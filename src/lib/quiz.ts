import { fetchTabMarkdown, type Manifest } from './content';
import { splitSections } from './markdown';

export interface QuizItem {
  slug: string;
  tabTitle: string;
  secId: string;
  heading: string;
  body: string;
}

let poolPromise: Promise<QuizItem[]> | null = null;
let poolVersion: string | null = null;

/** All heading sections across all tabs that have an answer body. */
export function getQuizPool(manifest: Manifest): Promise<QuizItem[]> {
  if (poolPromise && poolVersion === manifest.version) return poolPromise;
  poolVersion = manifest.version;
  poolPromise = (async () => {
    const items: QuizItem[] = [];
    for (const tab of manifest.tabs) {
      const md = await fetchTabMarkdown(tab);
      for (const sec of splitSections(md)) {
        if (sec.heading && sec.body.trim()) {
          items.push({
            slug: tab.slug,
            tabTitle: tab.title,
            secId: sec.id,
            heading: sec.heading,
            body: sec.body,
          });
        }
      }
    }
    return items;
  })();
  return poolPromise;
}

// Shared markdown helpers: split a tab's markdown into heading-delimited
// sections (used by recall mode, review tracking and search indexing).

export interface Section {
  /** Heading text (markdown stripped), or null for the intro before the first heading. */
  heading: string | null;
  /** Heading level 1-6 (0 for the intro section). */
  level: number;
  /** Anchor id (slugified heading), '' for the intro section. */
  id: string;
  /** Markdown body of the section (without the heading line). */
  body: string;
}

const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g');

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Strip inline markdown formatting, keeping the readable text. */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[a-z]*\n?/gi, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/^[\s:-]+$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/;

export function splitSections(md: string): Section[] {
  const lines = md.split('\n');
  const sections: Section[] = [];
  let current: Section = { heading: null, level: 0, id: '', body: '' };
  let inFence = false;
  const seenIds = new Set<string>();

  const push = () => {
    current.body = current.body.replace(/\n{3,}/g, '\n\n').trim();
    if (current.heading !== null || current.body) sections.push(current);
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) inFence = !inFence;
    const m = inFence ? null : line.match(HEADING_RE);
    if (m) {
      push();
      const heading = stripMarkdown(m[2]);
      let id = slugifyHeading(heading);
      if (seenIds.has(id)) {
        let n = 2;
        while (seenIds.has(`${id}-${n}`)) n++;
        id = `${id}-${n}`;
      }
      seenIds.add(id);
      current = { heading, level: m[1].length, id, body: '' };
    } else {
      current.body += line + '\n';
    }
  }
  push();
  return sections;
}

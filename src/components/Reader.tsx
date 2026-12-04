import { createElement, useEffect, useMemo, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { splitSections, type Section } from '../lib/markdown';
import { getReviews, setReview, type ReviewLevel } from '../lib/state';

export interface ScrollTarget {
  hash?: string;
  y?: number;
}

const mdComponents = {
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
};

function Body({ children }: { children: string }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={mdComponents}>
      {children}
    </Markdown>
  );
}

const RATE_BUTTONS: { level: ReviewLevel; label: string; title: string }[] = [
  { level: 'know', label: '✓', title: 'I know this' },
  { level: 'fuzzy', label: '~', title: 'Fuzzy — needs review' },
  { level: 'unknown', label: '✗', title: "Don't know this" },
];

function SectionBlock({
  section,
  recall,
  revealed,
  onToggleReveal,
  level,
  onRate,
}: {
  section: Section;
  recall: boolean;
  revealed: boolean;
  onToggleReveal: () => void;
  level: ReviewLevel | undefined;
  onRate: (headingId: string, title: string, level: ReviewLevel) => void;
}) {
  if (section.heading === null) {
    return (
      <div className="md-intro">
        <Body>{section.body}</Body>
      </div>
    );
  }

  const open = !recall || revealed;

  return (
    <section className={'q-section' + (recall ? ' recall' : '') + (open ? ' open' : '')}>
      <div className="q-head">
        {createElement(
          `h${Math.min(section.level, 6)}`,
          {
            id: section.id,
            className: recall ? 'q-toggle' : undefined,
            onClick: recall ? onToggleReveal : undefined,
            role: recall ? 'button' : undefined,
            tabIndex: recall ? 0 : undefined,
            onKeyDown: recall
              ? (e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleReveal();
                  }
                }
              : undefined,
            'aria-expanded': recall ? open : undefined,
          },
          <>
            {recall && <span className="q-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>}
            {section.heading}
          </>,
        )}
        <span className="rate-group" role="group" aria-label={`Rate: ${section.heading}`}>
          {RATE_BUTTONS.map((b) => (
            <button
              key={b.level}
              type="button"
              title={b.title}
              aria-label={`${b.title}: ${section.heading}`}
              aria-pressed={level === b.level}
              className={`rate-btn rate-${b.level}` + (level === b.level ? ' on' : '')}
              onClick={() => onRate(section.id, section.heading!, b.level)}
            >
              {b.label}
            </button>
          ))}
        </span>
      </div>
      {open && (
        <div className="q-body">
          <Body>{section.body}</Body>
        </div>
      )}
    </section>
  );
}

export default function Reader({
  markdown,
  slug,
  recall,
  scrollTarget,
}: {
  markdown: string;
  slug: string;
  recall: boolean;
  scrollTarget: ScrollTarget | null;
}) {
  const sections = useMemo(() => splitSections(markdown), [markdown]);
  const [levels, setLevels] = useState<Record<string, ReviewLevel>>({});
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());

  const [prevKey, setPrevKey] = useState(slug + String(recall));
  if (prevKey !== slug + String(recall)) {
    setPrevKey(slug + String(recall));
    setRevealed(new Set());
  }

  useEffect(() => {
    let cancelled = false;
    getReviews().then((all) => {
      if (cancelled) return;
      const forTab = all[slug] ?? {};
      const map: Record<string, ReviewLevel> = {};
      for (const [id, e] of Object.entries(forTab)) map[id] = e.level;
      setLevels(map);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!scrollTarget) return;
    if (scrollTarget.hash) {
      document.getElementById(scrollTarget.hash)?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, scrollTarget.y ?? 0);
    }
  }, [scrollTarget]);

  const rate = (headingId: string, title: string, level: ReviewLevel) => {
    const next = levels[headingId] === level ? null : level;
    setLevels((prev) => {
      const copy = { ...prev };
      if (next === null) delete copy[headingId];
      else copy[headingId] = next;
      return copy;
    });
    setReview(slug, headingId, title, next);
  };

  const toggleReveal = (id: string) => {
    setRevealed((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  };

  return (
    <div className="md">
      {sections.map((s) =>
        s.heading === null ? (
          <SectionBlock
            key="__intro"
            section={s}
            recall={false}
            revealed
            onToggleReveal={() => {}}
            level={undefined}
            onRate={() => {}}
          />
        ) : (
          <SectionBlock
            key={s.id}
            section={s}
            recall={recall}
            revealed={revealed.has(s.id)}
            onToggleReveal={() => toggleReveal(s.id)}
            level={levels[s.id]}
            onRate={rate}
          />
        ),
      )}
    </div>
  );
}

import { createElement, useEffect, useMemo, useState } from 'react';
import { splitSections, type Section } from '../lib/markdown';
import { getReviews, setReview, type ReviewLevel } from '../lib/state';
import Md from './Md';

export interface ScrollTarget {
  hash?: string;
  y?: number;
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
  depth,
  onRate,
}: {
  section: Section;
  recall: boolean;
  revealed: boolean;
  onToggleReveal: () => void;
  level: ReviewLevel | undefined;
  depth: number;
  onRate: (headingId: string, title: string, level: ReviewLevel) => void;
}) {
  if (section.heading === null) {
    return (
      <div className="md-intro">
        <Md>{section.body}</Md>
      </div>
    );
  }

  const open = !recall || revealed;
  const depthClass = depth > 0 ? ` q-d${Math.min(depth, 2)}` : '';

  return (
    <section className={'q-section' + (recall ? ' recall' : '') + (open ? ' open' : '') + depthClass}>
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
          <Md>{section.body}</Md>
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
  const { sections, minLevel } = useMemo(() => {
    const s = splitSections(markdown);
    const levels = s.filter((x) => x.heading !== null).map((x) => x.level);
    return { sections: s, minLevel: levels.length ? Math.min(...levels) : 1 };
  }, [markdown]);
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
            depth={0}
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
            depth={s.level - minLevel}
            onRate={rate}
          />
        ),
      )}
    </div>
  );
}

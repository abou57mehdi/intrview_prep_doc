import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Manifest } from '../lib/content';
import { getReviews, type ReviewLevel, type ReviewMap } from '../lib/state';

interface Row {
  slug: string;
  tabTitle: string;
  id: string;
  title: string;
  level: ReviewLevel;
}

const LEVEL_LABEL: Record<ReviewLevel, string> = {
  fuzzy: '~ fuzzy',
  unknown: '✗ unknown',
  know: '✓ know',
};

export default function Review({ manifest }: { manifest: Manifest }) {
  const [reviews, setReviews] = useState<ReviewMap | null>(null);

  useEffect(() => {
    getReviews().then(setReviews);
  }, []);

  if (!reviews) {
    return (
      <div className="page-msg">
        <p>Loading…</p>
      </div>
    );
  }

  const rows: Row[] = [];
  for (const [slug, tab] of Object.entries(reviews)) {
    const tabTitle = manifest.tabs.find((t) => t.slug === slug)?.title ?? slug;
    for (const [id, e] of Object.entries(tab)) {
      rows.push({ slug, tabTitle, id, title: e.title, level: e.level });
    }
  }

  const needsWork = rows.filter((r) => r.level !== 'know');
  const known = rows.filter((r) => r.level === 'know');
  const counts = {
    know: known.length,
    fuzzy: rows.filter((r) => r.level === 'fuzzy').length,
    unknown: rows.filter((r) => r.level === 'unknown').length,
  };

  const byTab = new Map<string, Row[]>();
  for (const r of needsWork) {
    const list = byTab.get(r.tabTitle) ?? [];
    list.push(r);
    byTab.set(r.tabTitle, list);
  }

  return (
    <div className="review-page">
      <h1 className="home-title">Review</h1>
      <p className="home-sub">
        {counts.know} known · {counts.fuzzy} fuzzy · {counts.unknown} unknown
      </p>

      {rows.length === 0 && (
        <p className="page-msg">
          Nothing rated yet. Open a tab and mark questions with ✓ / ~ / ✗ as you study — anything
          fuzzy or unknown will show up here.
        </p>
      )}

      {byTab.size > 0 && (
        <>
          <h2 className="review-h">Needs work</h2>
          {[...byTab.entries()].map(([tabTitle, items]) => (
            <section key={tabTitle} className="review-group">
              <h3 className="review-tab">{tabTitle}</h3>
              {items.map((r) => (
                <Link key={r.id} to={`/t/${r.slug}#${r.id}`} className={`review-item ${r.level}`}>
                  <span className="review-item-title">{r.title}</span>
                  <span className="review-item-level">{LEVEL_LABEL[r.level]}</span>
                </Link>
              ))}
            </section>
          ))}
        </>
      )}

      {known.length > 0 && (
        <>
          <h2 className="review-h">Known ({known.length})</h2>
          <div className="review-known">
            {known.map((r) => (
              <Link key={`${r.slug}#${r.id}`} to={`/t/${r.slug}#${r.id}`} className="review-item know">
                <span className="review-item-title">{r.title}</span>
                <span className="review-item-level">{r.tabTitle}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

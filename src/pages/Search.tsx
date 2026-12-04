import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Manifest } from '../lib/content';
import { searchNotes, type SearchHit } from '../lib/search';

export default function Search({ manifest }: { manifest: Manifest }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<SearchHit[] | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const query = q.trim();
    if (!query) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setBusy(true);
      searchNotes(manifest, query)
        .then((r) => {
          if (!cancelled) {
            setResults(r);
            setBusy(false);
          }
        })
        .catch(() => {
          if (!cancelled) setBusy(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [q, manifest]);

  const shown = q.trim() ? results : null;

  return (
    <div className="search-page">
      <h1 className="home-title">Search</h1>
      <input
        type="search"
        className="search-input"
        placeholder="Search all tabs…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
        aria-label="Search all tabs"
      />

      {busy && <p className="search-status">Searching…</p>}
      {!busy && shown !== null && shown.length === 0 && (
        <p className="search-status">No matches for “{q.trim()}”.</p>
      )}

      <div className="search-results">
        {shown?.map((r) => (
          <Link key={r.id} to={`/t/${r.slug}#${r.secId}`} className="search-hit">
            <span className="search-hit-head">
              <span className="search-hit-title">{r.heading}</span>
              <span className="search-hit-tab">{r.tabTitle}</span>
            </span>
            {r.text && <span className="search-hit-snippet">{r.text.slice(0, 140)}…</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { Manifest } from '../lib/content';
import { getState, lastTabKey } from '../lib/state';

export default function Home({ manifest }: { manifest: Manifest }) {
  const [lastSlug, setLastSlug] = useState<string | null>(null);

  useEffect(() => {
    getState<string>(lastTabKey).then((v) => setLastSlug(v ?? null));
  }, []);

  const lastTab = manifest.tabs.find((t) => t.slug === lastSlug);

  return (
    <div className="home">
      <h1 className="home-title">{manifest.title}</h1>
      <p className="home-sub">{manifest.tabs.length} tabs · read anywhere, even offline</p>

      {lastTab && (
        <Link className="btn3d primary continue-btn" to={`/t/${lastTab.slug}`}>
          Continue: {lastTab.title} →
        </Link>
      )}

      <div className="card-grid">
        {manifest.tabs.map((t) => (
          <Link key={t.id} to={`/t/${t.slug}`} className="tab-card">
            <span className="tab-card-title">{t.title}</span>
            <span className="tab-card-meta">{(t.bytes / 1024).toFixed(1)} KB</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

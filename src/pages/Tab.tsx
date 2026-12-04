import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { fetchTabMarkdown, type Manifest } from '../lib/content';
import { getState, setState, lastTabKey, scrollKey } from '../lib/state';
import type { ScrollTarget } from '../components/Reader';

const Reader = lazy(() => import('../components/Reader'));

export default function Tab({ manifest }: { manifest: Manifest }) {
  const { slug } = useParams();
  const location = useLocation();
  const tab = manifest.tabs.find((t) => t.slug === slug);

  const [md, setMd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scrollTarget, setScrollTarget] = useState<ScrollTarget | null>(null);
  const [recall, setRecall] = useState(false);

  const [prevTab, setPrevTab] = useState(tab);
  if (prevTab !== tab) {
    setPrevTab(tab);
    setMd(null);
    setError(null);
    setScrollTarget(null);
  }

  useEffect(() => {
    if (!tab) return;
    let cancelled = false;
    fetchTabMarkdown(tab)
      .then((m) => {
        if (!cancelled) setMd(m);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      });
    setState(lastTabKey, tab.slug);
    return () => {
      cancelled = true;
    };
  }, [tab]);

  useEffect(() => {
    if (!md || !tab) return;
    let cancelled = false;
    const target: Promise<ScrollTarget> = location.hash
      ? Promise.resolve({ hash: decodeURIComponent(location.hash.slice(1)) })
      : getState<number>(scrollKey(tab.slug)).then((y) => ({ y: y ?? 0 }));
    target.then((t) => {
      if (!cancelled) setScrollTarget(t);
    });
    return () => {
      cancelled = true;
    };
  }, [md, location.hash, tab]);

  useEffect(() => {
    if (!tab) return;
    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setState(scrollKey(tab.slug), window.scrollY);
      }, 250);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [tab]);

  if (!tab) {
    return (
      <div className="page-msg">
        <h1>Tab not found</h1>
        <p>No tab with slug “{slug}”.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-msg">
        <h1>{tab.title}</h1>
        <p>Failed to load: {error}</p>
      </div>
    );
  }

  return (
    <article className="tab-page">
      <div className="tab-toolbar">
        <button
          type="button"
          className={'btn3d toolbar-btn' + (recall ? ' primary' : '')}
          aria-pressed={recall}
          onClick={() => setRecall((r) => !r)}
        >
          {recall ? '▾ Recall mode on' : '▸ Recall mode'}
        </button>
        <span className="toolbar-hint">{recall ? 'Tap a question to reveal the answer' : ''}</span>
      </div>
      <Suspense fallback={<p className="page-msg">Loading…</p>}>
        {md !== null && <Reader markdown={md} slug={tab.slug} recall={recall} scrollTarget={scrollTarget} />}
      </Suspense>
    </article>
  );
}

import { useEffect, useState } from 'react';
import type { Manifest } from '../lib/content';
import { getQuizPool, type QuizItem } from '../lib/quiz';
import { getReviews, setReview, type ReviewLevel, type ReviewMap } from '../lib/state';
import Md from '../components/Md';

const RATE: { level: ReviewLevel; label: string }[] = [
  { level: 'know', label: '✓ Knew it' },
  { level: 'fuzzy', label: '~ Fuzzy' },
  { level: 'unknown', label: '✗ No idea' },
];

function pickRandom(pool: QuizItem[], excludeId: string | null, reviews: ReviewMap): QuizItem | null {
  const candidates = pool.filter((i) => `${i.slug}#${i.secId}` !== excludeId);
  if (!candidates.length) return null;
  // Prefer questions not yet marked "know" so weak spots come up more often.
  const notKnown = candidates.filter((i) => reviews[i.slug]?.[i.secId]?.level !== 'know');
  const arr = notKnown.length ? notKnown : candidates;
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function Quiz({ manifest }: { manifest: Manifest }) {
  const [pool, setPool] = useState<QuizItem[] | null>(null);
  const [reviews, setReviews] = useState<ReviewMap>({});
  const [current, setCurrent] = useState<QuizItem | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answered, setAnswered] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getQuizPool(manifest), getReviews()]).then(([p, r]) => {
      if (cancelled) return;
      setPool(p);
      setReviews(r);
      setCurrent(pickRandom(p, null, r));
    });
    return () => {
      cancelled = true;
    };
  }, [manifest]);

  const advance = (rv: ReviewMap) => {
    if (!pool) return;
    setRevealed(false);
    setCurrent(pickRandom(pool, current ? `${current.slug}#${current.secId}` : null, rv));
  };

  const rate = (level: ReviewLevel) => {
    if (!current) return;
    const next: ReviewMap = { ...reviews, [current.slug]: { ...reviews[current.slug] } };
    next[current.slug][current.secId] = { level, title: current.heading };
    setReviews(next);
    setReview(current.slug, current.secId, current.heading, level);
    setAnswered((n) => n + 1);
    advance(next);
  };

  if (pool && pool.length === 0) {
    return (
      <div className="page-msg">
        <h1>Quiz me</h1>
        <p>No questions found in the notes yet.</p>
      </div>
    );
  }

  return (
    <div className="quiz-page">
      <h1 className="home-title">Quiz me</h1>
      <p className="home-sub">
        {pool ? `${pool.length} questions · ${answered} answered this session` : 'Shuffling…'}
      </p>

      {current && (
        <div className="quiz-card">
          <div className="quiz-meta">
            <span className="quiz-tab">{current.tabTitle}</span>
          </div>
          <h2 className="quiz-question">{current.heading}</h2>

          {!revealed ? (
            <div className="quiz-actions">
              <button type="button" className="btn3d primary" onClick={() => setRevealed(true)}>
                Reveal answer
              </button>
              <button type="button" className="btn3d" onClick={() => advance(reviews)}>
                Skip
              </button>
            </div>
          ) : (
            <>
              <div className="quiz-answer md">
                <Md>{current.body}</Md>
              </div>
              <div className="quiz-rate">
                <span className="quiz-rate-label">How did you do?</span>
                <div className="quiz-actions">
                  {RATE.map((r) => (
                    <button
                      key={r.level}
                      type="button"
                      className={'btn3d' + (r.level === 'know' ? ' primary' : '')}
                      onClick={() => rate(r.level)}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

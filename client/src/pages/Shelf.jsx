import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GENRES } from '../genres';

export default function Shelf() {
  const [params, setParams] = useSearchParams();
  const genre = params.get('genre') || '';
  // The result remembers its genre, so an old list never shows under a new filter.
  const [result, setResult] = useState({ genre: null, stories: [], error: '' });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/stories${genre ? `?genre=${encodeURIComponent(genre)}` : ''}`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load stories');
        return res.json();
      })
      .then((stories) => !cancelled && setResult({ genre, stories, error: '' }))
      .catch((err) => !cancelled && setResult({ genre, stories: [], error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [genre]);

  const loading = result.genre !== genre;

  return (
    <div className="py-10">
      <h2 className="text-2xl font-bold text-white">Story Shelf</h2>
      <p className="mt-2 text-brand-muted">Browse branching community universes.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {['', ...GENRES].map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={genre === g}
            onClick={() => setParams(g ? { genre: g } : {})}
            className={`rounded border px-3 py-1 text-xs font-mono uppercase tracking-wider transition ${
              genre === g
                ? 'border-brand-accent bg-brand-accent text-brand-void'
                : 'border-brand-border text-brand-muted hover:text-white'
            }`}
          >
            {g || 'All'}
          </button>
        ))}
      </div>

      {loading && <p className="mt-6 text-sm text-brand-muted">Loading stories...</p>}
      {!loading && result.error && <p className="mt-6 text-sm text-red-400">{result.error}</p>}
      {!loading && !result.error && result.stories.length === 0 && (
        <p className="mt-6 text-sm text-brand-muted">No stories here yet.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {!loading &&
          result.stories.map((story) => (
            <Link
              key={story._id}
              to={`/story/${story._id}`}
              className="block bg-brand-card border border-brand-border hover:border-brand-accent/60 rounded-lg p-5 transition"
            >
              <div className="text-xs font-mono uppercase tracking-wider text-brand-accent mb-1">
                {story.genre}
              </div>
              <h3 className="text-lg font-bold text-white">{story.title}</h3>
              <p className="text-sm text-brand-muted mt-1">{story.summary}</p>
            </Link>
          ))}
      </div>
    </div>
  );
}
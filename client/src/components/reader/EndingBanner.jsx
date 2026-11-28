import { Link } from 'react-router-dom';

export default function EndingBanner({ storyId, parentId }) {
  return (
    <section className="bg-brand-card border border-brand-accent/40 rounded-lg p-8 text-center shadow-[0_0_25px_rgba(16,185,129,0.08)]">
      <div className="inline-block px-3 py-1 mb-3 text-xs font-mono uppercase tracking-widest text-brand-accent bg-brand-accentDim/40 border border-brand-accent/30 rounded">
        Branch Conclusion
      </div>
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-widest text-white uppercase">
        The End
      </h2>
      <p className="text-sm text-brand-muted mt-2 max-w-md mx-auto">
        This timeline has reached a conclusion. Explore alternate branches from an earlier crossroads or return to the shelf.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {parentId && (
          <Link
            to={`/story/${storyId}?node=${parentId}`}
            className="px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-brand-void bg-brand-accent rounded hover:opacity-90 transition"
          >
            ← Previous Crossroads
          </Link>
        )}
        <Link
          to="/"
          className="px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-slate-200 border border-brand-border rounded hover:border-slate-500 transition"
        >
          Back to Shelf
        </Link>
      </div>
    </section>
  );
}
import { Link } from 'react-router-dom';
import ChoiceCard from './ChoiceCard';

export default function Crossroads({ currentNodeId, choices, onSelectBranch, onVote }) {
  const sortedChoices = [...choices].sort((a, b) => b.netScore - a.netScore);

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <span className="text-brand-accent">///</span> The Crossroads
          </h2>
          <p className="text-xs text-brand-muted mt-0.5">
            Select a timeline to continue reading, or branch out with your own chapter.
          </p>
        </div>
        <span className="text-xs font-mono text-brand-muted hidden sm:inline-block">
          {sortedChoices.length} {sortedChoices.length === 1 ? 'Path' : 'Paths'} Available
        </span>
      </div>

      {sortedChoices.length === 0 ? (
        <div className="bg-brand-card border border-brand-border rounded-lg p-6 text-center text-sm text-brand-muted">
          No continuations have been written from this chapter yet. Be the first to branch this story.
        </div>
      ) : (
        <div className="space-y-4">
          {sortedChoices.map((branch) => (
            <ChoiceCard key={branch._id} node={branch} onSelect={onSelectBranch} onVote={onVote} />
          ))}
        </div>
      )}

      <Link
        to={`/write?parentId=${currentNodeId}`}
        className="block border border-dashed border-brand-border hover:border-brand-accent/60 rounded-lg p-5 text-center transition group bg-brand-card/40 hover:bg-brand-card/70"
      >
        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-muted group-hover:text-brand-accent transition font-mono uppercase tracking-wider">
          <span className="text-base font-bold">+</span>
          <span>Write Continuation From Here</span>
        </div>
        <p className="text-xs text-brand-muted/80 mt-1">
          Have an idea for the next chapter? Submit a new choice to branch the story.
        </p>
      </Link>
    </section>
  );
}
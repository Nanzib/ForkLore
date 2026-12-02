import { useState } from 'react';

export default function ChoiceCard({ node, onSelect }) {
  const [score, setScore] = useState(node.netScore);
  const [userVote, setUserVote] = useState(0);

  const handleVote = (e, delta) => {
    e.stopPropagation();
    const nextVote = userVote === delta ? 0 : delta;
    setScore(node.netScore + nextVote);
    setUserVote(nextVote);
  };

  const formattedScore = `${score >= 0 ? '+' : ''}${score}`;
  const isCanon = node.isCanon;

  return (
    <div
      onClick={() => onSelect(node._id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(node._id);
        }
      }}
      className={
        isCanon
          ? 'group relative bg-brand-card border-2 border-brand-accent rounded-lg p-5 sm:p-6 shadow-[0_0_20px_rgba(16,185,129,0.08)] hover:shadow-[0_0_25px_rgba(16,185,129,0.18)] transition-all duration-200 cursor-pointer'
          : 'group relative bg-brand-card border border-brand-border hover:border-slate-600 rounded-lg p-5 sm:p-6 transition-all duration-200 cursor-pointer'
      }
    >
      <div className="flex items-start justify-between gap-4 mb-2">
        {isCanon ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-brand-void bg-brand-accent rounded">
            ★ Official Canon Path
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-mono font-medium uppercase tracking-wider text-slate-300 bg-brand-void border border-brand-border rounded">
            Alternate Branch
          </span>
        )}

        <div
          className={
            isCanon
              ? 'flex items-center gap-1.5 bg-brand-void/80 border border-brand-accent/40 rounded px-2.5 py-1 text-xs font-mono'
              : 'flex items-center gap-1.5 bg-brand-void border border-brand-border rounded px-2.5 py-1 text-xs font-mono'
          }
        >
          <button
            type="button"
            onClick={(e) => handleVote(e, 1)}
            title="Upvote"
            className={`transition ${
              userVote === 1 ? 'text-brand-accent' : 'text-brand-muted hover:text-brand-accent'
            }`}
          >
            ▲
          </button>
          <span className={isCanon ? 'font-bold text-brand-accent' : 'font-medium text-slate-300'}>
            {formattedScore}
          </span>
          <button
            type="button"
            onClick={(e) => handleVote(e, -1)}
            title="Downvote"
            className={`transition ${
              userVote === -1 ? 'text-red-400' : 'text-brand-muted hover:text-red-400'
            }`}
          >
            ▼
          </button>
        </div>
      </div>

      <h3
        className={
          isCanon
            ? 'text-base sm:text-lg font-bold text-white group-hover:text-brand-accent transition mt-2 mb-1.5'
            : 'text-base sm:text-lg font-bold text-slate-200 group-hover:text-white transition mt-2 mb-1.5'
        }
      >
        “{node.choicePrompt}”
      </h3>

      <p className="text-sm text-brand-muted italic leading-relaxed line-clamp-2">
        {node.content}
      </p>

      <div className="mt-4 pt-3 border-t border-brand-border flex items-center justify-between text-xs text-brand-muted font-mono">
        <span>Author: @{node.authorId?.username || 'anonymous'}</span>
        <span
          className={
            isCanon
              ? 'text-brand-accent group-hover:translate-x-0.5 transition duration-150 font-medium'
              : 'text-slate-400 group-hover:translate-x-0.5 transition duration-150'
          }
        >
          Read Path →
        </span>
      </div>
    </div>
  );
}
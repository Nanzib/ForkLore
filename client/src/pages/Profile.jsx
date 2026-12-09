import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, token, authLoading, openAuthModal } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    setLoading(true);

    fetch('/api/auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load profile');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (authLoading || loading) {
    return (
      <div className="py-16 text-center font-mono text-sm text-brand-muted">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-2xl font-bold text-white">Sign in to view your profile</h2>
        <p className="text-sm text-brand-muted mt-2">
          Track your authored branches and earned community vote scores.
        </p>
        <button
          type="button"
          onClick={openAuthModal}
          className="mt-6 px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-brand-void bg-brand-accent rounded hover:opacity-90 transition"
        >
          Log In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="py-10 space-y-8">
      <header className="bg-brand-card border border-brand-border rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-brand-accent">
            Author Profile
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">@{user.username}</h2>
          <p className="text-xs font-mono text-brand-muted mt-1">{user.email}</p>
        </div>

        <div className="flex gap-6 font-mono">
          <div>
            <div className="text-[11px] uppercase text-brand-muted">Branches</div>
            <div className="text-xl font-bold text-white">
              {profile?.contributions?.length ?? 0}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase text-brand-muted">Earned Score</div>
            <div className="text-xl font-bold text-brand-accent">
              {profile ? `${profile.totalScore >= 0 ? '+' : ''}${profile.totalScore}` : '+0'}
            </div>
          </div>
        </div>
      </header>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <section className="space-y-4">
        <h3 className="text-lg font-bold text-white uppercase tracking-wider">
          <span className="text-brand-accent">///</span> Contributions
        </h3>

        {profile?.contributions?.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-lg p-6 text-sm text-brand-muted">
            You haven’t written any chapters yet.{' '}
            <Link to="/write" className="text-brand-accent hover:underline">
              Start a story
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-3">
            {profile?.contributions?.map((node) => {
              const storyId = node.storyId?._id || node.storyId;
              const storyTitle = node.storyId?.title || 'Story';
              return (
                <Link
                  key={node._id}
                  to={`/story/${storyId}?node=${node._id}`}
                  className="block bg-brand-card border border-brand-border hover:border-brand-accent/60 rounded-lg p-4 transition"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-brand-muted mb-1">
                    <span>
                      {storyTitle} • Depth {node.depth}
                    </span>
                    <span className="text-brand-accent font-semibold">
                      {node.netScore >= 0 ? `+${node.netScore}` : node.netScore}
                    </span>
                  </div>
                  <div className="text-base font-bold text-white">
                    {node.choicePrompt ? `“${node.choicePrompt}”` : node.title || 'Opening Chapter'}
                  </div>
                  <div className="mt-2 flex gap-2">
                    {node.isCanon && (
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-brand-void bg-brand-accent rounded">
                        ★ Canon
                      </span>
                    )}
                    {node.isEnding && (
                      <span className="px-2 py-0.5 text-[10px] font-mono uppercase text-slate-300 border border-brand-border rounded">
                        Ending
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
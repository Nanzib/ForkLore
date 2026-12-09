import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, closeAuthModal, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(username, email, password);
      }
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md bg-brand-card border border-brand-border rounded-lg p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">
            {mode === 'login' ? 'Log In to ForkLore' : 'Create Account'}
          </h2>
          <button
            type="button"
            onClick={closeAuthModal}
            className="text-brand-muted hover:text-white text-sm font-mono"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <label className="block">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-muted">
                Username
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full rounded border border-brand-border bg-brand-void px-3 py-2 text-sm text-white focus:border-brand-accent focus:outline-none"
              />
            </label>
          )}

          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wider text-brand-muted">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-brand-border bg-brand-void px-3 py-2 text-sm text-white focus:border-brand-accent focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-mono uppercase tracking-wider text-brand-muted">
              Password {mode === 'register' && '(min 8 chars)'}
            </span>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-brand-border bg-brand-void px-3 py-2 text-sm text-white focus:border-brand-accent focus:outline-none"
            />
          </label>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded bg-brand-accent py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-brand-void hover:opacity-90 disabled:opacity-50 transition"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Log In'
              : 'Sign Up'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-brand-border text-center text-xs text-brand-muted">
          {mode === 'login' ? (
            <>
              New to ForkLore?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="text-brand-accent hover:underline font-medium"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-brand-accent hover:underline font-medium"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
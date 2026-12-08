import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MarkdownEditor from '../components/editor/MarkdownEditor';
import { useAuth } from '../context/AuthContext';
import { GENRES } from '../genres';

const field = 'mt-1 w-full rounded border border-brand-border bg-brand-card p-2';

export default function Editor() {
  const [params] = useSearchParams();
  const parentId = params.get('parentId');
  const { user, authLoading, openAuthModal } = useAuth();

  if (authLoading) {
    return <div className="py-16 text-center font-mono text-sm text-brand-muted">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-2xl font-bold text-white">Log in to write</h2>
        <p className="text-sm text-brand-muted mt-2">
          You need an account to publish new stories or continuations.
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

  return <EditorForm key={parentId ?? 'new'} parentId={parentId} />;
}

function EditorForm({ parentId }) {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [form, setForm] = useState({
    title: '',
    genre: GENRES[0],
    summary: '',
    choicePrompt: '',
    content: '',
    isEnding: false,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const { title, genre, summary, choicePrompt, content, isEnding } = form;
    const body = parentId
      ? { parentId, title, choicePrompt, content, isEnding }
      : { title, genre, summary, content };

    try {
      const res = await fetch(parentId ? '/api/nodes' : '/api/stories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not save');
      navigate(parentId ? `/story/${data.storyId}?node=${data._id}` : `/story/${data._id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const textInput = (key, label, required = true) => (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        required={required}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={field}
      />
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className="py-10 space-y-5">
      <h2 className="text-2xl font-bold text-white">
        {parentId ? 'Write a Continuation' : 'Start a New Story'}
      </h2>

      {parentId ? (
        <>
          {textInput('choicePrompt', 'Choice prompt (shown on the crossroads card)')}
          {textInput('title', 'Chapter title (optional)', false)}
        </>
      ) : (
        <>
          {textInput('title', 'Title')}
          <label className="block">
            <span className="text-sm font-semibold">Genre</span>
            <select value={form.genre} onChange={(e) => set('genre', e.target.value)} className={field}>
              {GENRES.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          {textInput('summary', 'Summary')}
        </>
      )}

      <MarkdownEditor
        label={parentId ? 'Chapter content' : 'Opening section'}
        value={form.content}
        onChange={(value) => set('content', value)}
      />

      {parentId && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.isEnding}
            onChange={(e) => set('isEnding', e.target.checked)}
          />
          Mark as an Ending
        </label>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-brand-accent px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-brand-void disabled:opacity-50"
      >
        {saving ? 'Publishing...' : 'Publish'}
      </button>
    </form>
  );
}
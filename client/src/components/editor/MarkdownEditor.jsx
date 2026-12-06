import ReactMarkdown from 'react-markdown';

// react-markdown doesn't render raw HTML, so the preview can't run injected scripts.
export default function MarkdownEditor({ label, value, onChange }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="block">
        <span className="text-sm font-semibold">{label} (Markdown)</span>
        <textarea
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 h-64 w-full rounded border border-brand-border bg-brand-card p-3 font-mono text-sm"
        />
      </label>
      <div>
        <span className="text-sm font-semibold">Preview</span>
        <div className="mt-1 h-64 overflow-auto break-words rounded border border-brand-border bg-brand-card p-3 space-y-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-brand-accent [&_blockquote]:pl-3 [&_a]:underline">
          <ReactMarkdown>{value || '*Nothing to preview yet.*'}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
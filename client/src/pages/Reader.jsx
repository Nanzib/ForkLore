import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../components/reader/Breadcrumbs';
import Crossroads from '../components/reader/Crossroads';
import EndingBanner from '../components/reader/EndingBanner';

export default function Reader() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [story, setStory] = useState(null);
  const [nodeData, setNodeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestedNodeId = searchParams.get('node');

  useEffect(() => {
    let cancelled = false;

    async function loadChapter() {
      setLoading(true);
      setError(null);

      try {
        const storyRes = await fetch(`/api/stories/${id}`);
        if (!storyRes.ok) throw new Error('Story not found');
        const storyJson = await storyRes.json();

        const targetNodeId = requestedNodeId || storyJson.rootNodeId;
        if (!targetNodeId) throw new Error('Story has no opening chapter');

        const nodeRes = await fetch(`/api/nodes/${targetNodeId}`);
        if (!nodeRes.ok) throw new Error('Story branch not found');
        const nodeJson = await nodeRes.json();

        if (!cancelled) {
          setStory(storyJson);
          setNodeData(nodeJson);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadChapter();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return () => {
      cancelled = true;
    };
  }, [id, requestedNodeId]);

  if (loading) {
    return (
      <div className="py-16 text-center font-mono text-sm text-brand-muted">
        Loading story branch...
      </div>
    );
  }

  if (error || !story || !nodeData?.node) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-2xl font-bold text-white">Story branch not found</h2>
        <p className="text-sm text-brand-muted mt-2">
          {error || 'The requested story or chapter does not exist.'}
        </p>
        <Link
          to="/"
          className="inline-block mt-6 px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-brand-void bg-brand-accent rounded hover:opacity-90 transition"
        >
          Return to Shelf
        </Link>
      </div>
    );
  }

  const { node: currentNode, children: childChoices, trail } = nodeData;
  const paragraphs = currentNode.content.split('\n\n');
  const formattedScore = `${currentNode.netScore >= 0 ? '+' : ''}${currentNode.netScore}`;
  const authorName = currentNode.authorId?.username || 'anonymous';

  const handleSelectBranch = (nextNodeId) => {
    navigate(`/story/${story._id}?node=${nextNodeId}`);
  };

  return (
    <div className="py-10">
      <Breadcrumbs story={story} trail={trail} />

      <header className="mb-8">
        <div className="inline-block px-2 py-0.5 mb-3 text-[11px] font-mono uppercase tracking-wider text-brand-accent bg-brand-accentDim/40 border border-brand-accent/30 rounded">
          {story.genre}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3">
          {currentNode.title || `Chapter ${String(currentNode.depth).padStart(2, '0')}`}
        </h1>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-mono text-brand-muted pb-4 border-b border-brand-border">
          <span>
            BY <strong className="text-slate-300 font-medium">@{authorName}</strong>
          </span>
          <span>•</span>
          <span>
            DEPTH: <strong className="text-slate-300 font-medium">{currentNode.depth}</strong>
          </span>
          <span>•</span>
          <span>
            COMMUNITY SCORE:{' '}
            <strong className="text-brand-accent font-semibold">{formattedScore}</strong>
          </span>
        </div>
      </header>

      <article className="bg-brand-card border border-brand-border rounded-lg p-6 sm:p-8 mb-12 shadow-xl">
        <div className="space-y-4 text-slate-200 text-base sm:text-lg leading-relaxed font-normal">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>

      {currentNode.isEnding ? (
        <EndingBanner storyId={story._id} parentId={currentNode.parentId} />
      ) : (
        <Crossroads
          currentNodeId={currentNode._id}
          choices={childChoices}
          onSelectBranch={handleSelectBranch}
        />
      )}
    </div>
  );
}
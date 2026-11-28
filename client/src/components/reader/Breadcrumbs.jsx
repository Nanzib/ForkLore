import { Link } from 'react-router-dom';

export default function Breadcrumbs({ story, trail }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-mono text-brand-muted mb-6">
      <Link to="/" className="hover:text-white transition uppercase">
        Shelf
      </Link>
      <span>/</span>
      <Link
        to={`/story/${story._id}`}
        className="hover:text-white transition uppercase truncate max-w-[200px] sm:max-w-none"
      >
        {story.title}
      </Link>

      {trail.map((node, index) => {
        const isLast = index === trail.length - 1;
        const label = `Chapter ${String(node.depth).padStart(2, '0')}`;

        return (
          <span key={node._id} className="flex items-center gap-2">
            <span>/</span>
            {isLast ? (
              <span className="text-brand-accent font-semibold uppercase">{label}</span>
            ) : (
              <Link
                to={`/story/${story._id}?node=${node._id}`}
                className="hover:text-white transition uppercase"
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
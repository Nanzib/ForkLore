import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Reader from './pages/Reader';

// Placeholder route components
function Shelf() {
  return (
    <div className="py-10">
      <h2 className="text-2xl font-bold text-white">Story Shelf (Catalog)</h2>
      <p className="mt-2 text-brand-muted">Browse branching community universes.</p>
      <Link
        to="/story/story-04"
        className="inline-block mt-6 px-4 py-2 text-sm font-mono font-semibold text-brand-void bg-brand-accent rounded hover:opacity-90 transition"
      >
        Open Reader Demo →
      </Link>
    </div>
  );
}

function Editor() {
  return (
    <div className="py-10">
      <h2 className="text-2xl font-bold text-emerald-400">Chapter Editor</h2>
      <p className="mt-2 text-brand-muted">Draft new story branches and continuations.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-brand-void text-[#E6EDE9]">
        {/* Top Global Navbar */}
        <header className="w-full border-b border-brand-border bg-brand-void/90 sticky top-0 z-50 backdrop-blur-md">
          <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-0.5 text-xl font-black tracking-tight group">
              <span className="text-white group-hover:text-slate-200 transition">Fork</span>
              <span className="text-brand-accent tracking-tighter">Lore</span>
            </Link>

            {/* Right Navigation Actions */}
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link to="/" className="text-brand-muted hover:text-white transition">
                Shelf
              </Link>
              <Link to="/story/story-04" className="text-brand-muted hover:text-white transition">
                Reader Demo
              </Link>
              <Link to="/write" className="text-brand-muted hover:text-white transition">
                Write
              </Link>

              {/* Login Link */}
              <button
                type="button"
                className="px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-accent border border-brand-accent/60 rounded hover:bg-brand-accent hover:text-brand-void transition duration-200"
              >
                Log In
              </button>
            </nav>
          </div>
        </header>

        {/* Dynamic Route View */}
        <main className="flex-1 w-full max-w-3xl mx-auto px-6">
          <Routes>
            <Route path="/" element={<Shelf />} />
            <Route path="/story/:id" element={<Reader />} />
            <Route path="/write" element={<Editor />} />
          </Routes>
        </main>

        {/* Simple Footer */}
        <footer className="w-full border-t border-brand-border py-6 text-center text-xs font-mono text-brand-muted">
          <div className="max-w-4xl mx-auto px-6 flex items-center justify-center">
            <span>ForkLore — Collaborative Branching Fiction</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
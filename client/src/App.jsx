import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthModal from './components/auth/AuthModal';
import Reader from './pages/Reader';
import Shelf from './pages/Shelf';
import Editor from './pages/Editor';
import Profile from './pages/Profile';

function AppShell() {
  const { user, logout, openAuthModal } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-brand-void text-[#E6EDE9]">
      <header className="w-full border-b border-brand-border bg-brand-void/90 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-0.5 text-xl font-black tracking-tight group">
            <span className="text-white group-hover:text-slate-200 transition">Fork</span>
            <span className="text-brand-accent tracking-tighter">Lore</span>
          </Link>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-brand-muted hover:text-white transition">
              Shelf
            </Link>
            <Link to="/write" className="text-brand-muted hover:text-white transition">
              Write
            </Link>

            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  to="/profile"
                  className="text-xs font-mono text-brand-accent hover:underline"
                >
                  @{user.username}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-muted border border-brand-border rounded hover:text-white hover:border-slate-500 transition duration-200"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-accent border border-brand-accent/60 rounded hover:bg-brand-accent hover:text-brand-void transition duration-200"
              >
                Log In
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-6">
        <Routes>
          <Route path="/" element={<Shelf />} />
          <Route path="/story/:id" element={<Reader />} />
          <Route path="/write" element={<Editor />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>

      <footer className="w-full border-t border-brand-border py-6 text-center text-xs font-mono text-brand-muted">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-center">
          <span>ForkLore — Collaborative Branching Fiction</span>
        </div>
      </footer>

      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
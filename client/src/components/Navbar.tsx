import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
      <nav
          className="px-4 sm:px-6 py-3 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-primary)' }}
      >
        <Link
            to="/"
            className="text-sm font-medium tracking-widest uppercase transition-colors"
            style={{ color: 'var(--accent)' }}
        >
          Dual N-Back
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Theme toggle */}
          <button onClick={toggleTheme} className="theme-toggle" title="Toggle theme">
            {theme === 'dark' ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                  <span className="hidden sm:inline">Light</span>
                </>
            ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                  <span className="hidden sm:inline">Dark</span>
                </>
            )}
          </button>

          {user ? (
              <>
                <Link
                    to="/stats"
                    className="text-xs tracking-widest uppercase transition-colors hidden sm:inline"
                    style={{ color: 'var(--text-dim)' }}
                >
                  Stats
                </Link>
                <span className="text-xs hidden sm:inline" style={{ color: 'var(--text-dimmer)' }}>{user.username}</span>
                <button
                    onClick={handleLogout}
                    className="text-xs tracking-widest uppercase transition-colors hover:text-red-400"
                    style={{ color: 'var(--text-dim)' }}
                >
                  Logout
                </button>
              </>
          ) : (
              <Link
                  to="/login"
                  className="text-xs tracking-widest uppercase transition-colors"
                  style={{ color: 'var(--text-dim)' }}
              >
                Sign in
              </Link>
          )}
        </div>
      </nav>
  );
}
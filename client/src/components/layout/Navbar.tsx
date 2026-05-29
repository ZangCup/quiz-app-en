import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const linkClass = 'hover:text-indigo-200 transition-colors whitespace-nowrap';

  return (
    <nav className="bg-indigo-600 text-white shadow-lg">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="text-xl font-bold tracking-tight shrink-0">
            Quiz App
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-3 text-sm">
            {!isAuthenticated ? (
              <>
                <Link to="/auth/login" className={linkClass}>Login</Link>
                <Link
                  to="/auth/register"
                  className="bg-white text-indigo-600 px-3 py-1.5 rounded-md font-medium hover:bg-indigo-50 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className={linkClass}>Dashboard</Link>
                {user?.role === 'organizer' ? (
                  <>
                    <Link to="/organizer/quizzes" className={linkClass}>My Quizzes</Link>
                    <Link to="/organizer/quiz/create" className={linkClass}>Create</Link>
                  </>
                ) : (
                  <Link to="/join" className={linkClass}>Join Quiz</Link>
                )}
                <Link to="/profile" className={linkClass}>{user?.username}</Link>
                <button
                  onClick={handleLogout}
                  className="bg-white/20 px-3 py-1.5 rounded-md hover:bg-white/30 transition-colors"
                >
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white p-1"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden pb-3 space-y-1 text-sm">
            {!isAuthenticated ? (
              <>
                <Link to="/auth/login" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>Login</Link>
                <Link to="/auth/register" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                {user?.role === 'organizer' ? (
                  <>
                    <Link to="/organizer/quizzes" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>My Quizzes</Link>
                    <Link to="/organizer/quiz/create" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>Create Quiz</Link>
                  </>
                ) : (
                  <Link to="/join" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>Join Quiz</Link>
                )}
                <Link to="/profile" className="block py-2 px-2 hover:bg-indigo-700 rounded" onClick={() => setMenuOpen(false)}>{user?.username}</Link>
                <button onClick={handleLogout} className="block w-full text-left py-2 px-2 hover:bg-indigo-700 rounded">Logout</button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

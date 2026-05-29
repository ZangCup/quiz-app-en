import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-5xl font-bold text-indigo-600 mb-4">Quiz App</h1>
      <p className="text-xl text-slate-600 mb-10 max-w-xl">
        Real-time quiz competition platform — create, join, compete, and rank, all in one place
      </p>

      {!isAuthenticated ? (
        <div className="flex gap-4">
          <Link
            to="/auth/register"
            className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Sign Up
          </Link>
          <Link
            to="/auth/login"
            className="border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-50 transition-colors"
          >
            Login
          </Link>
        </div>
      ) : (
        <div className="flex gap-4">
          {user?.role === 'organizer' ? (
            <>
              <Link
                to="/organizer/quiz/create"
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Create Quiz
              </Link>
              <Link
                to="/organizer/quizzes"
                className="border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-50 transition-colors"
              >
                Manage Quizzes
              </Link>
            </>
          ) : (
            <Link
              to="/join"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Join Quiz
            </Link>
          )}
        </div>
      )}

      <div className="mt-16 grid grid-cols-3 gap-8 max-w-3xl">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-3xl mb-2">📝</div>
          <h3 className="font-semibold mb-1">Create</h3>
          <p className="text-sm text-slate-500">Set questions, time limits and rules</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-3xl mb-2">🚀</div>
          <h3 className="font-semibold mb-1">Join Live</h3>
          <p className="text-sm text-slate-500">Enter a room code and answer in sync</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="text-3xl mb-2">🏆</div>
          <h3 className="font-semibold mb-1">Leaderboard</h3>
          <p className="text-sm text-slate-500">Real-time scoring, instant ranking</p>
        </div>
      </div>
    </div>
  );
}

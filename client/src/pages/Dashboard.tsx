import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function Dashboard() {
  const { user, fetchUser } = useAuthStore();

  useEffect(() => {
    if (!user) fetchUser();
  }, [user, fetchUser]);

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="py-8">
      <h1 className="text-3xl font-bold mb-2">Welcome, {user.username}</h1>
      <p className="text-slate-500 mb-8">
        Role: {user.role === 'organizer' ? 'Organizer' : 'Participant'}
      </p>

      {user.role === 'organizer' ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to="/organizer/quiz/create"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📝</div>
            <h3 className="font-semibold text-lg mb-1">Create Quiz</h3>
            <p className="text-sm text-slate-500">Set questions, time limits and rules</p>
          </Link>
          <Link
            to="/organizer/quizzes"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-lg mb-1">Manage Quizzes</h3>
            <p className="text-sm text-slate-500">View and edit your created quizzes</p>
          </Link>
          <Link
            to="/profile"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">👤</div>
            <h3 className="font-semibold text-lg mb-1">My Profile</h3>
            <p className="text-sm text-slate-500">View participation and creation history</p>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to="/join"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🚀</div>
            <h3 className="font-semibold text-lg mb-1">Join Quiz</h3>
            <p className="text-sm text-slate-500">Enter a room code to join a live quiz</p>
          </Link>
          <Link
            to="/profile"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🏆</div>
            <h3 className="font-semibold text-lg mb-1">My Results</h3>
            <p className="text-sm text-slate-500">View your history and rankings</p>
          </Link>
        </div>
      )}
    </div>
  );
}

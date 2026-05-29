import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';
import Leaderboard from '../../components/quiz/Leaderboard';
import { useAuthStore } from '../../store/authStore';

export default function QuizResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { sessionId?: number } | null;
  const { user } = useAuthStore();

  const { quizFinished, finalLeaderboard } = useSocket();

  // Find current user in leaderboard
  const myEntry = finalLeaderboard.find((e) => e.user_id === user?.id);

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🏆</div>
        <h1 className="text-3xl font-bold text-slate-800">Quiz Finished</h1>
        <p className="text-slate-500 mt-2">Thanks for participating!</p>
      </div>

      {/* My result card */}
      {myEntry && (
        <div className="bg-indigo-50 rounded-xl p-6 mb-8 text-center">
          <p className="text-lg text-slate-600 mb-2">(You)You scored</p>
          <p className="text-4xl font-bold text-indigo-600">
            #{myEntry.rank}
          </p>
          <div className="flex justify-center gap-8 mt-3">
            <div>
              <span className="text-2xl font-bold text-slate-700">{myEntry.total_score}</span>
              <span className="text-sm text-slate-500 ml-1">pts</span>
            </div>
            <div>
              <span className="text-2xl font-bold text-slate-700">{myEntry.correct_count}</span>
              <span className="text-sm text-slate-500 ml-1"> correct</span>
            </div>
          </div>
        </div>
      )}

      {/* Final leaderboard */}
      <Leaderboard
        entries={finalLeaderboard}
        highlightUserId={user?.id}
        title="Final Ranking"
      />

      {/* CTAs */}
      <div className="mt-8 flex gap-4 justify-center">
        <button
          onClick={() => navigate('/join')}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
        >
          Join Another Quiz
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

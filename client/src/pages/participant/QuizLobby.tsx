import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';

export default function QuizLobby() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { sessionId?: number; roomCode?: string } | null;

  const [quizTitle, setQuizTitle] = useState('Loading...');
  const [countdown, setCountdown] = useState<number | null>(null);

  const {
    connected,
    participants,
    currentQuestion,
    quizFinished,
    finalLeaderboard,
    joinRoom,
  } = useSocket(state?.roomCode);

  useEffect(() => {
    if (!state?.roomCode) {
      navigate('/join');
      return;
    }
    joinRoom(state.roomCode);
  }, []);

  // Listen for quiz-started via store (quizStarted triggers when currentQuestion is set)
  useEffect(() => {
    if (currentQuestion) {
      navigate(`/quiz/${id}/play`, { state: { sessionId: state?.sessionId } });
    }
  }, [currentQuestion]);

  // Listen for quiz-finished (in case it was previously finished)
  useEffect(() => {
    if (quizFinished && finalLeaderboard.length > 0) {
      navigate(`/quiz/${id}/result`, { state: { sessionId: state?.sessionId } });
    }
  }, [quizFinished]);

  // Listen for quiz-started event (via custom listener on socket store)
  useEffect(() => {
    // The quiz-started event sets totalQuestions > 0 without currentQuestion
    // We detect this by watching for a short delay after connection
  }, []);

  return (
    <div className="max-w-lg mx-auto py-20 text-center">
      <div className="text-6xl mb-6">⏳</div>
      <h2 className="text-2xl font-bold mb-2">{quizTitle}</h2>
      <p className="text-slate-500 mb-2">
        Room Code: <span className="font-mono font-bold text-indigo-600 text-lg">{state?.roomCode}</span>
      </p>

      <div className="flex items-center justify-center gap-2 mb-8">
        <span className={`inline-block w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-sm text-slate-500">
          {connected ? 'Connected' : 'Connecting...'}
        </span>
      </div>

      {countdown !== null ? (
        <div className="bg-indigo-50 rounded-xl p-6 mb-6">
          <p className="text-lg font-bold text-indigo-600">The quiz is about to start</p>
          <p className="text-5xl font-bold text-indigo-600 mt-2">{countdown}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <p className="text-slate-600 mb-4">Waiting for organizerStart Quiz...</p>
          <div className="animate-spin h-6 w-6 border-3 border-indigo-600 border-t-transparent rounded-full mx-auto" />
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 text-sm font-medium text-slate-600">
          Joined Participants ({participants.length})
        </div>
        <div className="divide-y divide-slate-50">
          {participants.length === 0 ? (
            <div className="px-4 py-6 text-center text-slate-400 text-sm">WaitingParticipantsJoin...</div>
          ) : (
            participants.map((p) => (
              <div key={p.user_id} className="px-4 py-3 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-medium">
                  {p.username?.charAt(0).toUpperCase() || '?'}
                </span>
                <span className="font-medium text-slate-700">{p.username}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

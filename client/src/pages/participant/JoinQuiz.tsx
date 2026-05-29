import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { joinByCode } from '../../api/quiz';

export default function JoinQuiz() {
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (roomCode.trim().length < 4) {
      setError('Please enter a valid room code');
      return;
    }

    setLoading(true);
    try {
      const { quiz, session } = await joinByCode(roomCode.trim().toUpperCase());
      navigate(`/quiz/${quiz.id}/lobby`, { state: { sessionId: session.id, roomCode: quiz.room_code } });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Failed to join. Please check room code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20">
      <div className="bg-white p-8 rounded-xl shadow-sm text-center">
        <div className="text-5xl mb-4">🚀</div>
        <h2 className="text-2xl font-bold mb-2">Join Quiz</h2>
        <p className="text-slate-500 mb-6">Enter the 6-digit room code from the organizer</p>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            className="w-full text-center text-3xl font-mono font-bold tracking-[0.3em] border-2 border-slate-300 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 uppercase"
            placeholder="ABC123"
            maxLength={8}
            required
            autoFocus
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg text-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Joining...' : 'Join Quiz'}
          </button>
        </form>
      </div>
    </div>
  );
}

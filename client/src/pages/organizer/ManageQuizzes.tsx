import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getQuizzes, deleteQuiz } from '../../api/quiz';
import { useQuizStore } from '../../store/quizStore';
import type { Quiz } from '../../types';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';

export default function ManageQuizzes() {
  const { quizzes, setQuizzes, removeQuiz } = useQuizStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchQuizzes = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getQuizzes();
      setQuizzes(data);
    } catch {
      setError('Failed to load quiz list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Confirm delete this quiz？All questions will also be deleted。')) return;
    try {
      await deleteQuiz(id);
      removeQuiz(id);
    } catch {
      alert('Delete failed');
    }
  };

  if (loading) return <Loading text="Loading quiz...table..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchQuizzes} />;

  return (
    <div className="py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Quizzes</h1>
        <Link
          to="/organizer/quiz/create"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Create Quiz
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center">
          <p className="text-slate-400 text-lg mb-4">No quizzes yet</p>
          <Link
            to="/organizer/quiz/create"
            className="text-indigo-600 hover:underline"
          >
            Create your first quiz
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map((quiz: Quiz) => (
            <div key={quiz.id} className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-800">{quiz.title}</h2>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    quiz.status === 'draft'
                      ? 'bg-slate-100 text-slate-500'
                      : quiz.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {quiz.status === 'draft' ? 'Draft' : quiz.status === 'active' ? 'Live' : 'Published'}
                </span>
              </div>
              <p className="text-sm text-slate-500 mb-2">
                Room Code: <span className="font-mono font-bold text-indigo-600">{quiz.room_code}</span>
              </p>
              <p className="text-sm text-slate-500 mb-4">
                Time：{quiz.answer_time} sec/question
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/organizer/quiz/${quiz.id}/questions`)}
                  className="text-sm px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition-colors"
                >
                  Question Manager
                </button>
                <button
                  onClick={() => navigate(`/organizer/quiz/${quiz.id}/edit`)}
                  className="text-sm px-3 py-1.5 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => navigate(`/organizer/quiz/${quiz.id}/session`)}
                  className="text-sm px-3 py-1.5 bg-green-50 text-green-600 rounded-md hover:bg-green-100 transition-colors"
                >
                  Start Quiz
                </button>
                <button
                  onClick={() => handleDelete(quiz.id)}
                  className="text-sm px-3 py-1.5 bg-red-50 text-red-500 rounded-md hover:bg-red-100 transition-colors ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

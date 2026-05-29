import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuizById, updateQuiz, getCategories } from '../../api/quiz';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';

export default function EditQuiz() {
  const { id } = useParams<{ id: string }>();
  const quizId = Number(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [answerTime, setAnswerTime] = useState(30);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [rules, setRules] = useState('');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quiz, cats] = await Promise.all([getQuizById(quizId), getCategories()]);
        setTitle(quiz.title);
        setDescription(quiz.description || '');
        setAnswerTime(quiz.answer_time);
        setRules(quiz.rules || '');
        setCategories(cats);
      } catch {
        setError('Failed to load quiz data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [quizId]);

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateQuiz(quizId, {
        title,
        description,
        answer_time: answerTime,
        rules,
        category_ids: selectedCategories.length > 0 ? selectedCategories : undefined,
      });
      navigate('/organizer/quizzes');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Loading quiz...data..." />;
  if (error && !title) return <ErrorMessage message={error} />;

  return (
    <div className="py-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Quiz</h1>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm space-y-5">
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Quiz Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Time per Question：<span className="text-indigo-600 font-bold">{answerTime} sec</span>
          </label>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={answerTime}
            onChange={(e) => setAnswerTime(Number(e.target.value))}
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Categories</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedCategories.includes(cat.id)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/organizer/quizzes')}
            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

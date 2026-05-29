import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createQuiz, getCategories } from '../../api/quiz';
import { useQuizStore } from '../../store/quizStore';
import { quizSchema } from '../../utils/validators';

export default function CreateQuiz() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [answerTime, setAnswerTime] = useState(30);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [rules, setRules] = useState('');
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { addQuiz } = useQuizStore();
  const navigate = useNavigate();

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = quizSchema.safeParse({
      title,
      description,
      answer_time: answerTime,
      category_ids: selectedCategories,
      rules,
    });

    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    setLoading(true);
    try {
      const quiz = await createQuiz(validation.data);
      addQuiz(quiz);
      navigate(`/organizer/quiz/${quiz.id}/questions`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Create Quiz</h1>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-sm space-y-5">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Quiz Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Example：2024Annual Knowledge Quiz"
            required
            maxLength={100}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="QuizDescription（optional）"
            maxLength={500}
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
          <div className="flex justify-between text-xs text-slate-400">
            <span>5 sec</span>
            <span>120 sec</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Categories (multi-select)*</label>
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

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Rules (optional)</label>
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
            placeholder='Example：{"max_participants": 20}'
            maxLength={1000}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create & Add Questions'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/organizer/quizzes')}
            className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, uploadQuestionImage } from '../../api/question';
import { getQuizById } from '../../api/quiz';
import type { Question, QuestionOption } from '../../types';
import Loading from '../../components/common/Loading';
import ErrorMessage from '../../components/common/ErrorMessage';
import ImageUpload from '../../components/common/ImageUpload';

export default function ManageQuestions() {
  const { id } = useParams<{ id: string }>();
  const quizId = Number(id);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  // Form state
  const [type, setType] = useState<'single_choice' | 'multi_choice'>('single_choice');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [points, setPoints] = useState(10);
  const [options, setOptions] = useState<{ content: string; is_correct: boolean; order_label: string }[]>([
    { content: '', is_correct: false, order_label: 'A' },
    { content: '', is_correct: false, order_label: 'B' },
    { content: '', is_correct: true, order_label: 'C' },
    { content: '', is_correct: false, order_label: 'D' },
  ]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [qs, quiz] = await Promise.all([getQuestions(quizId), getQuizById(quizId)]);
      setQuestions(qs);
      setQuizTitle(quiz.title);
    } catch {
      setError('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [quizId]);

  const resetForm = () => {
    setType('single_choice');
    setContent('');
    setImageUrl(null);
    setPoints(10);
    setOptions([
      { content: '', is_correct: false, order_label: 'A' },
      { content: '', is_correct: false, order_label: 'B' },
      { content: '', is_correct: true, order_label: 'C' },
      { content: '', is_correct: false, order_label: 'D' },
    ]);
    setFormError('');
    setEditingQuestion(null);
  };

  const openEdit = (q: Question) => {
    setEditingQuestion(q);
    setType(q.type as 'single_choice' | 'multi_choice');
    setContent(q.content);
    setImageUrl(q.image_url);
    setPoints(q.points);
    setOptions(
      q.options.map((o: QuestionOption) => ({
        content: o.content,
        is_correct: o.is_correct === 1,
        order_label: o.order_label,
      }))
    );
    setShowModal(true);
  };

  const openAdd = () => {
    resetForm();
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!content.trim()) {
      setFormError('Please enter question text');
      return;
    }
    if (options.filter((o) => o.is_correct).length === 0) {
      setFormError('Please set at least oneCorrect Answer');
      return;
    }
    if (type === 'single_choice' && options.filter((o) => o.is_correct).length > 1) {
      setFormError('Singlequestionscan only have oneCorrect Answer');
      return;
    }
    if (options.some((o) => !o.content.trim())) {
      setFormError('Please fill in all option content');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        quiz_id: quizId,
        type,
        content,
        image_url: imageUrl || '',
        points,
        order_num: editingQuestion
          ? editingQuestion.order_num
          : questions.length + 1,
        options,
      };

      if (editingQuestion) {
        await updateQuestion(editingQuestion.id, payload);
      } else {
        await createQuestion(payload);
      }
      setShowModal(false);
      resetForm();
      await fetchData();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (qId: number) => {
    if (!confirm('Confirm delete this question？')) return;
    try {
      await deleteQuestion(qId);
      await fetchData();
    } catch {
      alert('Delete failed');
    }
  };

  const handleImageUpload = async (file: File) => {
    if (editingQuestion) {
      const url = await uploadQuestionImage(editingQuestion.id, file);
      setImageUrl(url);
    } else {
      setFormError('Save the question first before uploading an image');
    }
  };

  if (loading) return <Loading text="Loading questions..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchData} />;

  return (
    <div className="py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{quizTitle}</h1>
          <p className="text-slate-500 text-sm">Question Manager · {questions.length} questions</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/organizer/quizzes"
            className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Back to list
          </Link>
          <button
            onClick={openAdd}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            + Add Question
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center">
          <p className="text-slate-400 mb-4">No questions yet</p>
          <button
            onClick={openAdd}
            className="text-indigo-600 hover:underline"
          >
            Add your first question
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={q.id} className="bg-white p-4 rounded-xl shadow-sm">
              <div className="flex items-start gap-3">
                <span className="text-sm font-bold text-slate-400 mt-1">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-600 font-medium">
                      {q.type === 'single_choice' ? 'Single' : 'Multi'}
                    </span>
                    <span className="text-xs text-slate-400">{q.points} pts</span>
                  </div>
                  <p className="text-slate-700 truncate">{q.content}</p>
                  <div className="flex gap-1 mt-2">
                    {q.options.map((o: QuestionOption) => (
                      <span
                        key={o.id}
                        className={`text-xs px-1.5 py-0.5 rounded ${
                          o.is_correct ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {o.order_label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(q)}
                    className="text-xs px-2 py-1 text-slate-500 hover:bg-slate-100 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="text-xs px-2 py-1 text-red-500 hover:bg-red-50 rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg mx-4 mb-20">
            <h2 className="text-xl font-bold mb-4">
              {editingQuestion ? 'Edit Question' : 'Add Question'}
            </h2>

            {formError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">{formError}</div>
            )}

            <div className="space-y-4">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setType('single_choice');
                    setOptions(options.map((o, i) => ({ ...o, is_correct: i === 2 })));
                  }}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    type === 'single_choice'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Single Choice
                </button>
                <button
                  type="button"
                  onClick={() => setType('multi_choice')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    type === 'multi_choice'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Multi Choice
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">questionstext *</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={2}
                  placeholder="Enterquestionsquestion content..."
                />
              </div>

              {(editingQuestion || imageUrl) && (
                <ImageUpload currentImage={imageUrl} onUpload={handleImageUpload} />
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Points: <span className="text-indigo-600 font-bold">{points}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={50}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Option（Click marker button to setCorrect Answer）
                </label>
                {options.map((opt, i) => (
                  <div key={opt.order_label} className="flex items-center gap-2 mb-2">
                    <span className="w-8 text-center font-bold text-slate-500 text-sm">
                      {opt.order_label}
                    </span>
                    <input
                      type="text"
                      value={opt.content}
                      onChange={(e) => {
                        const newOptions = [...options];
                        newOptions[i].content = e.target.value;
                        setOptions(newOptions);
                      }}
                      className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder={`Options ${opt.order_label}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newOptions = [...options];
                        if (type === 'single_choice') {
                          newOptions.forEach((o) => (o.is_correct = false));
                        }
                        newOptions[i].is_correct = !opt.is_correct;
                        setOptions(newOptions);
                      }}
                      className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                        opt.is_correct
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}
                    >
                      {opt.is_correct ? '✓ Correct' : 'Mark'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingQuestion ? 'Update Question' : 'Add Question'}
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-6 py-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

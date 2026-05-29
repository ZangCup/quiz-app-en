import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { getProfile, getParticipations, getMyQuizzes, getParticipationDetail } from '../api/profile';
import type { ProfileData, ParticipationRecord } from '../api/profile';
import type { Quiz, ParticipantAnswer } from '../types';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Profile() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [participations, setParticipations] = useState<ParticipationRecord[]>([]);
  const [myQuizzes, setMyQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'participations' | 'quizzes'>('participations');
  const [detailId, setDetailId] = useState<number | null>(null);
  const [detail, setDetail] = useState<{
    answers: ParticipantAnswer[];
    quiz: Quiz;
    questions: Array<{
      id: number;
      content: string;
      type: string;
      image_url: string | null;
      points: number;
      options: Array<{ id: number; content: string; is_correct: number; order_label: string }>;
      your_answer: string | null;
      is_correct: number | null;
      points_earned: number;
    }>;
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [profileData, parts, quizzes] = await Promise.all([
        getProfile(),
        getParticipations(),
        getMyQuizzes(),
      ]);
      setProfile(profileData);
      setParticipations(parts);
      setMyQuizzes(quizzes);
    } catch {
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (sessionId: number) => {
    setDetailId(sessionId);
    setDetailLoading(true);
    try {
      const data = await getParticipationDetail(sessionId);
      setDetail(data as never);
    } catch {
      // ignore
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) return <Loading text="Loading profile..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadAll} />;

  const { stats } = profile || { stats: { total_participations: 0, total_quizzes_created: 0, highest_score: 0, average_score: 0 } };

  return (
    <div className="py-8 max-w-4xl mx-auto">
      {/* Profile header */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl font-bold">
            {user?.username?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.username}</h1>
            <p className="text-slate-500">{user?.email}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
              user?.role === 'organizer' ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600'
            }`}>
              {user?.role === 'organizer' ? 'Organizer' : 'Participants'}
            </span>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-indigo-600">{stats.total_participations}</div>
            <div className="text-xs text-slate-500">Participations</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-indigo-600">{stats.total_quizzes_created}</div>
            <div className="text-xs text-slate-500">Create Quiz</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-indigo-600">{stats.highest_score}</div>
            <div className="text-xs text-slate-500">Highest Score</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-indigo-600">{stats.average_score}</div>
            <div className="text-xs text-slate-500">Average Score</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-4 bg-white rounded-xl shadow-sm overflow-hidden">
        <button
          onClick={() => { setActiveTab('participations'); setDetailId(null); setDetail(null); }}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            activeTab === 'participations' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Participation History ({participations.length})
        </button>
        {user?.role === 'organizer' && (
          <button
            onClick={() => { setActiveTab('quizzes'); setDetailId(null); setDetail(null); }}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              activeTab === 'quizzes' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Created Quizzes ({myQuizzes.length})
          </button>
        )}
      </div>

      {/* Content */}
      {activeTab === 'participations' ? (
        <div className="space-y-3">
          {participations.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center text-slate-400">
              No participation history
            </div>
          ) : (
            participations.map((p, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm">
                <div
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => detailId === p.session_id ? setDetailId(null) : loadDetail(p.session_id)}
                >
                  <div>
                    <h3 className="font-medium text-slate-800">{p.quiz_title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Room Code: {p.quiz_room_code} · Rank: #{p.rank}/{p.total_participants} participants
                    </p>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <div className="font-bold text-indigo-600">{p.score} pts</div>
                      <div className="text-xs text-slate-400">{p.correct_count} correct</div>
                    </div>
                    <span className={`text-sm transition-transform ${detailId === p.session_id ? 'rotate-90' : ''}`}>▶</span>
                  </div>
                </div>

                {/* Detail panel */}
                {detailId === p.session_id && (
                  <div className="border-t border-slate-100 p-4">
                    {detailLoading ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin h-5 w-5 border-2 border-indigo-600 border-t-transparent rounded-full" />
                      </div>
                    ) : detail ? (
                      <div className="space-y-3">
                        {detail.questions.map((q, qi) => {
                          const yourAnswer = q.your_answer ? JSON.parse(q.your_answer) : [];
                          const isCorrect = q.is_correct;
                          return (
                            <div key={q.id} className={`p-3 rounded-lg border ${isCorrect ? 'border-green-200 bg-green-50' : isCorrect === 0 ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-slate-50'}`}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-slate-400">Q{qi + 1}</span>
                                <span className="text-xs px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">{q.type === 'single_choice' ? 'Single' : 'Multi'}</span>
                                <span className="text-xs text-slate-400">{q.points} pts</span>
                                {isCorrect === 1 && <span className="text-xs text-green-600 font-medium">✓ Correct +{q.points_earned} pts</span>}
                                {isCorrect === 0 && <span className="text-xs text-red-500 font-medium">✗ Incorrect</span>}
                              </div>
                              <p className="text-sm text-slate-700 mb-2">{q.content}</p>
                              <div className="flex flex-wrap gap-1">
                                {q.options.map((opt) => (
                                  <span key={opt.id} className={`text-xs px-2 py-0.5 rounded-full ${
                                    opt.is_correct === 1 ? 'bg-green-200 text-green-800' :
                                    yourAnswer.includes(opt.order_label) && opt.is_correct === 0 ? 'bg-red-200 text-red-800' :
                                    'bg-slate-100 text-slate-500'
                                  }`}>
                                    {opt.order_label}. {opt.content}
                                    {opt.is_correct === 1 && ' ✓'}
                                    {yourAnswer.includes(opt.order_label) && opt.is_correct === 0 && ' ✗'}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {myQuizzes.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center text-slate-400">
              No quizzes created
            </div>
          ) : (
            myQuizzes.map((q) => (
              <div key={q.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-slate-800">{q.title}</h3>
                  <p className="text-xs text-slate-400">
                    Room Code: {q.room_code} · {new Date(q.created_at).toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  q.status === 'finished' ? 'bg-slate-100 text-slate-500' :
                  q.status === 'active' ? 'bg-green-100 text-green-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  {q.status === 'draft' ? 'Draft' : q.status === 'active' ? 'Live' : q.status === 'finished' ? 'Ended' : 'Published'}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getQuizById } from '../../api/quiz';
import { getQuestions } from '../../api/question';
import { useSocket } from '../../hooks/useSocket';
import type { Quiz, Question, QuestionOption } from '../../types';
import Loading from '../../components/common/Loading';
import Leaderboard from '../../components/quiz/Leaderboard';
import Timer from '../../components/quiz/Timer';

export default function QuizSessionControl() {
  const { id } = useParams<{ id: string }>();
  const quizId = Number(id);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const {
    connected,
    sessionId,
    participants,
    questionNumber,
    totalQuestions,
    leaderboard,
    questionResult,
    quizFinished,
    finalLeaderboard,
    organizerAction,
    joinRoom,
    timeLeft,
  } = useSocket();

  // Fetch quiz and questions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quizData, questionsData] = await Promise.all([
          getQuizById(quizId),
          getQuestions(quizId),
        ]);
        setQuiz(quizData);
        setQuestions(questionsData);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [quizId]);

  // Join socket room when quiz data is loaded
  useEffect(() => {
    if (quiz?.room_code) {
      joinRoom(quiz.room_code);
    }
  }, [quiz?.room_code, joinRoom]);

  const handleStart = () => {
    if (!sessionId) return;
    organizerAction(sessionId, 'start');
  };

  const handleNext = () => {
    if (!sessionId) return;
    organizerAction(sessionId, 'next');
  };

  const handleFinish = () => {
    if (!sessionId) return;
    organizerAction(sessionId, 'finish');
  };

  const currentFullQuestion = questions[questionNumber - 1] || null;

  if (loading) return <Loading text="Loading quiz...data..." />;
  if (!quiz) return <div className="py-8 text-center text-slate-500">Quiz not found</div>;

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{quiz.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-slate-500">
              Room Code: <span className="font-mono font-bold text-indigo-600 text-xl">{quiz.room_code}</span>
            </span>
            <button
              onClick={() => navigator.clipboard.writeText(quiz.room_code)}
              className="text-xs text-indigo-500 hover:text-indigo-700 underline"
            >
              Copy
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-slate-500">{connected ? 'Connected' : 'Not connected'}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Participants panel */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 font-medium text-slate-700 text-sm">
              Participants ({participants.length})
            </div>
            <div className="divide-y divide-slate-50 max-h-[500px] overflow-y-auto">
              {participants.length === 0 ? (
                <div className="px-4 py-8 text-center text-slate-400 text-sm">
                  WaitingParticipantsJoin...
                </div>
              ) : (
                participants.map((p) => (
                  <div key={p.user_id} className="px-4 py-2.5 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">
                      {p.username?.charAt(0).toUpperCase() || '?'}
                    </span>
                    <span className="text-sm text-slate-700">{p.username}</span>
                    <span className="ml-auto text-xs font-semibold text-indigo-600">{p.total_score} pts</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Main area */}
        <div className="col-span-2 space-y-4">
          {/* Controls */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">
                {currentFullQuestion ? `Q${questionNumber}/${totalQuestions}` : 'Waiting to start'}
              </div>
              <div className="flex gap-2">
                {!quizFinished && (
                  <>
                    {questionNumber === 0 ? (
                      <button
                        onClick={handleStart}
                        disabled={participants.length === 0}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Start Quiz
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={handleNext}
                          className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                        >
                          Next Question
                        </button>
                        <button
                          onClick={handleFinish}
                          className="px-6 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
                        >
                          End Quiz
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
            {questionNumber > 0 && (
              <div className="mt-2 w-48">
                <Timer timeLeft={timeLeft} totalTime={quiz.answer_time} />
              </div>
            )}
          </div>

          {/* Question preview */}
          {currentFullQuestion && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-sm font-medium text-slate-500 mb-3">Question Preview (organizer view)</h3>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-600 font-medium">
                  {currentFullQuestion.type === 'single_choice' ? 'Single' : 'Multi'}
                </span>
                <span className="text-xs text-slate-400">{currentFullQuestion.points} pts</span>
              </div>
              <p className="text-lg font-medium text-slate-800 mb-4">{currentFullQuestion.content}</p>
              {currentFullQuestion.image_url && (
                <img src={currentFullQuestion.image_url} alt="" className="max-h-40 rounded-lg mb-4" />
              )}
              <div className="space-y-2">
                {currentFullQuestion.options.map((opt: QuestionOption) => (
                  <div
                    key={opt.id}
                    className={`p-3 rounded-lg border-2 flex items-center gap-3 ${
                      opt.is_correct === 1 ? 'border-green-400 bg-green-50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-sm font-semibold">
                      {opt.order_label}
                    </span>
                    <span className="text-slate-700">{opt.content}</span>
                    {opt.is_correct === 1 && (
                      <span className="ml-auto text-green-600 text-sm font-medium">✓ Correct</span>
                    )}
                  </div>
                ))}
              </div>
              {questionResult && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-sm text-slate-600">
                    Answer Statistics：{questionResult.correctCount}/{questionResult.totalAnswers} correct
                  </p>
                </div>
              )}
            </div>
          )}

          {!currentFullQuestion && !quizFinished && (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="text-5xl mb-4">🎯</div>
              <p className="text-slate-500">
                {participants.length === 0 ? 'Waiting for participants to join before starting' : 'Click "Start Quiz" to push the first question'}
              </p>
            </div>
          )}

          {/* Leaderboard */}
          <Leaderboard
            entries={quizFinished ? finalLeaderboard : leaderboard}
            title={quizFinished ? 'Final Leaderboard' : 'Live Leaderboard'}
          />
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';
import Timer from '../../components/quiz/Timer';
import QuestionCard from '../../components/quiz/QuestionCard';

export default function QuizPlay() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { sessionId?: number } | null;

  const {
    currentQuestion,
    questionNumber,
    totalQuestions,
    timeLeft,
    totalTime,
    canAnswer,
    questionResult,
    quizFinished,
    finalLeaderboard,
    submitAnswer,
    setTimeLeft,
  } = useSocket();

  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [answerFeedback, setAnswerFeedback] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
    correctOptions: string[];
  } | null>(null);

  // Reset selections when question changes
  useEffect(() => {
    setSelectedOptions([]);
    setSubmitted(false);
    setAnswerFeedback(null);
  }, [questionNumber]);

  // Countdown timer
  useEffect(() => {
    if (!canAnswer || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [canAnswer, timeLeft, setTimeLeft]);

  // Navigate to result on quiz finish
  useEffect(() => {
    if (quizFinished) {
      navigate(`/quiz/${id}/result`, { state: { sessionId: state?.sessionId } });
    }
  }, [quizFinished, id, navigate, state?.sessionId]);

  const handleSubmit = () => {
    if (!canAnswer || submitted || selectedOptions.length === 0) return;
    if (!currentQuestion || !state?.sessionId) return;

    setSubmitted(true);
    submitAnswer(state.sessionId, currentQuestion.id, selectedOptions);
  };

  const handleSelect = (labels: string[]) => {
    if (!canAnswer || submitted) return;
    setSelectedOptions(labels);
  };

  if (!currentQuestion && !quizFinished) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full mb-4" />
        <p className="text-slate-500">Waiting for question...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      {/* Header bar */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-500">
          Q{questionNumber}/{totalQuestions}
        </span>
        <div className="flex-1 mx-6">
          <Timer timeLeft={timeLeft} totalTime={totalTime} />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <QuestionCard
          question={currentQuestion}
          showCorrect={questionResult !== null || submitted}
          selectedOptions={selectedOptions}
          onSelect={handleSelect}
          disabled={!canAnswer || submitted}
        />
      )}

      {/* Question result overlay */}
      {questionResult && (
        <div className="mt-4 bg-blue-50 rounded-xl p-4 text-center">
          <p className="text-sm text-blue-700">
            Correct answer: {questionResult.correctOptionIds.join(', ')} |{' '}
            {questionResult.correctCount}correct / {questionResult.totalAnswers}answered
          </p>
        </div>
      )}

      {/* Answer feedback */}
      {answerFeedback && (
        <div
          className={`mt-4 p-4 rounded-xl text-center font-medium ${
            answerFeedback.isCorrect
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {answerFeedback.isCorrect ? '✓ AnswerCorrect！' : '✗ Incorrect'}
          <span className="ml-2">Score: {answerFeedback.pointsEarned} pts</span>
        </div>
      )}

      {/* Submit button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={!canAnswer || submitted || selectedOptions.length === 0}
          className="w-48 py-3 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {submitted ? 'Submitted' : 'Submit Answer'}
        </button>
      </div>

      {/* Single choice auto-submit */}
      {currentQuestion?.type === 'single_choice' && selectedOptions.length === 1 && !submitted && canAnswer && (
        <p className="text-center text-xs text-slate-400 mt-2">
          Selected, click"Submit Answer"to confirm
        </p>
      )}
    </div>
  );
}

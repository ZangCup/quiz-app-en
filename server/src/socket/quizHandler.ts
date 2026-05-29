import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth';
import * as quizModel from '../models/quizModel';
import * as questionModel from '../models/questionModel';
import * as sessionModel from '../models/sessionModel';
import { calculatePoints, checkAnswer } from '../utils/scoring';

interface AuthSocket extends Socket {
  userId?: number;
  username?: string;
  role?: string;
}

// Track active timers to clear on early transitions
const activeTimers = new Map<number, ReturnType<typeof setTimeout>>();

export function setupQuizHandler(io: Server): void {
  const quizNamespace = io.of('/quiz');

  quizNamespace.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('No authentication token provided'));
    }
    try {
      const decoded = jwt.verify(token as string, JWT_SECRET) as { id: number; username: string; role: string };
      socket.userId = decoded.id;
      socket.username = decoded.username;
      socket.role = decoded.role;
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  quizNamespace.on('connection', (socket: AuthSocket) => {
    console.log(`Socket connected: user=${socket.username} (${socket.userId})`);

    // --- Join Room ---
    socket.on('join-room', ({ roomCode }: { roomCode: string }) => {
      if (!socket.userId) return;

      const quiz = quizModel.findByRoomCode(roomCode.toUpperCase());
      if (!quiz) {
        socket.emit('error', { message: 'Invalid room code' });
        return;
      }

      // Find or create active session
      let session = sessionModel.findActiveByQuizId(quiz.id);
      if (!session) {
        const { id } = sessionModel.create(quiz.id);
        session = sessionModel.findById(id);
      }

      if (!session) {
        socket.emit('error', { message: 'Failed to create session' });
        return;
      }

      // Join the socket room
      const roomName = `quiz-${session.id}`;
      socket.join(roomName);
      (socket as { roomName?: string }).roomName = roomName;
      (socket as { sessionId?: number }).sessionId = session.id;

      const participants = sessionModel.getParticipants(session.id);

      // Handle differently for organizers vs participants
      if (socket.role === 'organizer') {
        // Organizers just join to monitor; they are NOT added as participants
        socket.emit('room-joined', {
          sessionId: session.id,
          quizTitle: quiz.title,
          participants,
          role: 'organizer',
        });
      } else {
        // Add participant record
        sessionModel.addParticipant(session.id, socket.userId);

        const updatedParticipants = sessionModel.getParticipants(session.id);

        // Notify the joiner with full participant list
        socket.emit('room-joined', {
          sessionId: session.id,
          quizTitle: quiz.title,
          participants: updatedParticipants,
          role: 'participant',
        });

        // Broadcast to everyone else in the room
        socket.to(roomName).emit('participant-joined', {
          user_id: socket.userId,
          username: socket.username,
          total_score: 0,
          correct_count: 0,
        });
      }
    });

    // --- Organizer Actions ---
    socket.on(
      'organizer-action',
      async ({ sessionId, action }: { sessionId: number; action: 'start' | 'next' | 'finish' }) => {
        if (socket.role !== 'organizer') {
          socket.emit('error', { message: 'OnlyOrganizercan perform this action' });
          return;
        }

        const session = sessionModel.findById(sessionId);
        if (!session) {
          socket.emit('error', { message: 'Session not found' });
          return;
        }

        const quiz = quizModel.findById(session.quiz_id);
        if (!quiz || quiz.creator_id !== socket.userId) {
          socket.emit('error', { message: 'Permission denied for this quiz' });
          return;
        }

        const roomName = `quiz-${sessionId}`;
        const questions = questionModel.findByQuizId(quiz.id);

        if (action === 'start') {
          sessionModel.updateStatus(sessionId, 'active');
          quizModel.update(quiz.id, { status: 'active' });

          quizNamespace.to(roomName).emit('quiz-started', {
            totalQuestions: questions.length,
          });

          // Automatically push first question after a short delay
          setTimeout(() => {
            pushQuestion(sessionId, 0, quiz.answer_time, questions, quizNamespace, roomName);
          }, 2000);
        } else if (action === 'next') {
          const nextIndex = session.current_question_index + 1;
          if (nextIndex >= questions.length) {
            // No more questions, finish the quiz
            finishQuiz(sessionId, quiz.id, quizNamespace, roomName);
            return;
          }
          pushQuestion(sessionId, nextIndex, quiz.answer_time, questions, quizNamespace, roomName);
        } else if (action === 'finish') {
          finishQuiz(sessionId, quiz.id, quizNamespace, roomName);
        }

        // Send leaderboard update to organizer
        const leaderboard = sessionModel.getLeaderboard(sessionId);
        quizNamespace.to(roomName).emit('leaderboard-update', {
          leaderboard: leaderboard.map((e, i) => ({ ...e, rank: i + 1 })),
        });
      }
    );

    // --- Submit Answer ---
    socket.on(
      'submit-answer',
      async ({
        sessionId,
        questionId,
        selectedOptions,
      }: {
        sessionId: number;
        questionId: number;
        selectedOptions: string[];
      }) => {
        if (!socket.userId) return;

        const session = sessionModel.findById(sessionId);
        if (!session || session.status !== 'active') {
          socket.emit('error', { message: 'Cannot answer at this moment' });
          return;
        }

        // Check if already answered
        if (sessionModel.hasAnswered(sessionId, socket.userId, questionId)) {
          socket.emit('error', { message: '(You)already answered this question' });
          return;
        }

        // Check time window
        if (!session.question_started_at) {
          socket.emit('error', { message: 'Question has not started yet' });
          return;
        }

        const quiz = quizModel.findById(session.quiz_id);
        if (!quiz) return;

        const questionStartTime = new Date(session.question_started_at).getTime();
        const now = Date.now();
        const answerTimeMs = now - questionStartTime;
        const totalTimeMs = quiz.answer_time * 1000;

        if (answerTimeMs > totalTimeMs + 2000) {
          // 2s grace period for latency
          socket.emit('error', { message: 'Timeexpired' });
          return;
        }

        // Get question with options
        const question = questionModel.findById(questionId);
        if (!question) {
          socket.emit('error', { message: 'Question not found' });
          return;
        }

        const correctLabels = question.options
          .filter((o) => o.is_correct === 1)
          .map((o) => o.order_label);

        const isCorrect = checkAnswer(correctLabels, selectedOptions, question.type === 'multi_choice');
        const points = calculatePoints(
          question.points,
          isCorrect,
          Math.min(answerTimeMs, totalTimeMs),
          totalTimeMs
        );

        // Record answer
        sessionModel.recordAnswer({
          session_id: sessionId,
          user_id: socket.userId,
          question_id: questionId,
          selected_options: JSON.stringify(selectedOptions),
          is_correct: isCorrect ? 1 : 0,
          points_earned: points,
          answer_time_ms: Math.min(answerTimeMs, totalTimeMs),
        });

        // Update participant score
        sessionModel.updateParticipantScore(sessionId, socket.userId, isCorrect, points);

        // Send individual result
        socket.emit('answer-result', {
          isCorrect,
          pointsEarned: points,
          correctOptions: correctLabels,
        });

        // Update leaderboard
        const leaderboard = sessionModel.getLeaderboard(sessionId);
        const roomName = `quiz-${sessionId}`;
        quizNamespace.to(roomName).emit('leaderboard-update', {
          leaderboard: leaderboard.map((e, i) => ({ ...e, rank: i + 1 })),
        });
      }
    );

    // --- Disconnect ---
    socket.on('disconnect', () => {
      const sessionId = (socket as { sessionId?: number }).sessionId;
      const roomName = (socket as { roomName?: string }).roomName;

      if (sessionId && roomName && socket.userId) {
        quizNamespace.to(roomName).emit('participant-left', {
          userId: socket.userId,
        });
      }
      console.log(`Socket disconnected: user=${socket.username}`);
    });
  });
}

function pushQuestion(
  sessionId: number,
  questionIndex: number,
  answerTime: number,
  questions: questionModel.QuestionRow[],
  namespace: ReturnType<typeof Server.prototype.of>,
  roomName: string
): void {
  if (questionIndex >= questions.length) return;

  const question = questions[questionIndex];

  // Clear existing timer
  const existingTimer = activeTimers.get(sessionId);
  if (existingTimer) clearTimeout(existingTimer);

  // Update session
  sessionModel.setCurrentQuestion(sessionId, questionIndex);
  sessionModel.updateStatus(sessionId, 'active');

  // Get full question with options
  const fullQuestion = questionModel.findById(question.id);
  if (!fullQuestion) return;

  // Send question without correct answers to participants
  const questionForParticipants = {
    ...fullQuestion,
    options: fullQuestion.options.map((o) => ({
      id: o.id,
      content: o.content,
      order_label: o.order_label,
    })),
  };

  namespace.to(roomName).emit('question-show', {
    question: questionForParticipants,
    questionNumber: questionIndex + 1,
    totalQuestions: questions.length,
    timeLimit: answerTime,
  });

  // Set timer for question end
  const timer = setTimeout(() => {
    const correctOptionIds = fullQuestion.options
      .filter((o) => o.is_correct === 1)
      .map((o) => o.order_label);

    // Count answers
    const db = questionModel.findById(question.id);
    const session = sessionModel.findById(sessionId);

    namespace.to(roomName).emit('question-end', {
      questionId: question.id,
      correctOptionIds,
      correctOptions: fullQuestion.options.filter((o) => o.is_correct === 1).map((o) => ({
        label: o.order_label,
        content: o.content,
      })),
    });

    activeTimers.delete(sessionId);
  }, answerTime * 1000);

  activeTimers.set(sessionId, timer);
}

function finishQuiz(
  sessionId: number,
  quizId: number,
  namespace: ReturnType<typeof Server.prototype.of>,
  roomName: string
): void {
  // Clear timer
  const timer = activeTimers.get(sessionId);
  if (timer) clearTimeout(timer);
  activeTimers.delete(sessionId);

  sessionModel.updateStatus(sessionId, 'finished');
  quizModel.update(quizId, { status: 'finished' });

  const leaderboard = sessionModel.getLeaderboard(sessionId);

  namespace.to(roomName).emit('quiz-finished', {
    finalLeaderboard: leaderboard.map((e, i) => ({ ...e, rank: i + 1 })),
  });
}

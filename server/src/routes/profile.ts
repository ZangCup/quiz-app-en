import { Router, Request, Response } from 'express';
import * as userModel from '../models/userModel';
import * as quizModel from '../models/quizModel';
import * as sessionModel from '../models/sessionModel';
import * as questionModel from '../models/questionModel';
import { authMiddleware } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

router.get('/me', (req: Request, res: Response): void => {
  const user = userModel.findById(req.user!.id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  const participations = sessionModel.getParticipationsByUser(user.id);
  const createdQuizzes = quizModel.findByCreatorId(user.id);

  const total_participations = participations.length;
  const total_quizzes_created = createdQuizzes.length;
  const highest_score =
    participations.length > 0
      ? Math.max(...participations.map((p) => p.score))
      : 0;
  const average_score =
    participations.length > 0
      ? Math.round(participations.reduce((sum, p) => sum + p.score, 0) / participations.length)
      : 0;

  res.json({
    user,
    stats: {
      total_participations,
      total_quizzes_created,
      highest_score,
      average_score,
    },
  });
});

router.get('/participations', (req: Request, res: Response): void => {
  const records = sessionModel.getParticipationsByUser(req.user!.id);
  res.json(records);
});

router.get('/participation/:sessionId/detail', (req: Request, res: Response): void => {
  const sessionId = Number(req.params.sessionId);
  const session = sessionModel.findById(sessionId);
  if (!session) {
    res.status(404).json({ message: 'Session not found' });
    return;
  }

  const quiz = quizModel.findById(session.quiz_id);
  const answers = sessionModel.getParticipantAnswers(sessionId, req.user!.id);
  const questions = questionModel.findByQuizId(session.quiz_id);

  const questionsWithAnswers = questions.map((q) => {
    const answer = answers.find((a) => a.question_id === q.id);
    return {
      id: q.id,
      content: q.content,
      type: q.type,
      image_url: q.image_url,
      points: q.points,
      options: q.options,
      your_answer: answer?.selected_options || null,
      is_correct: answer?.is_correct ?? null,
      points_earned: answer?.points_earned ?? 0,
    };
  });

  res.json({ answers, quiz, questions: questionsWithAnswers });
});

router.get('/quizzes', (req: Request, res: Response): void => {
  if (req.user!.role !== 'organizer') {
    res.json([]);
    return;
  }
  const quizzes = quizModel.findByCreatorId(req.user!.id);
  res.json(quizzes);
});

router.put('/update', (req: Request, res: Response): void => {
  const { username } = req.body;
  if (!username) {
    res.status(400).json({ message: 'Please provide a field to update' });
    return;
  }

  userModel.updateProfile(req.user!.id, { username });
  const user = userModel.findById(req.user!.id);
  res.json({ user });
});

export default router;

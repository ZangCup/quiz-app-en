import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as quizModel from '../models/quizModel';
import * as sessionModel from '../models/sessionModel';
import { authMiddleware, requireRole } from '../middleware/auth';
import { generateRoomCode } from '../utils/roomCode';

const router = Router();

router.use(authMiddleware);

const createQuizSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  answer_time: z.number().min(5).max(300),
  category_ids: z.array(z.number()).min(1),
  rules: z.string().max(1000).optional(),
});

router.get('/categories', (_req: Request, res: Response): void => {
  res.json(quizModel.getAllCategories());
});

router.post('/', requireRole('organizer'), (req: Request, res: Response): void => {
  try {
    const data = createQuizSchema.parse(req.body);
    const roomCode = generateRoomCode();

    const { id } = quizModel.create({
      title: data.title,
      description: data.description,
      creator_id: req.user!.id,
      room_code: roomCode,
      answer_time: data.answer_time,
      rules: data.rules,
    });

    quizModel.setCategories(id, data.category_ids);
    const quiz = quizModel.findById(id);
    res.status(201).json(quiz);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ message: 'Input validation failed', errors: err.errors });
      return;
    }
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', (req: Request, res: Response): void => {
  const quizzes = quizModel.findByCreatorId(req.user!.id);
  res.json(quizzes);
});

router.get('/:id', (req: Request, res: Response): void => {
  const quiz = quizModel.findById(Number(req.params.id));
  if (!quiz) {
    res.status(404).json({ message: 'Quiz not found' });
    return;
  }
  const categories = quizModel.getCategories(quiz.id);
  res.json({ ...quiz, categories });
});

router.put('/:id', requireRole('organizer'), (req: Request, res: Response): void => {
  const quiz = quizModel.findById(Number(req.params.id));
  if (!quiz) {
    res.status(404).json({ message: 'Quiz not found' });
    return;
  }
  if (quiz.creator_id !== req.user!.id) {
    res.status(403).json({ message: 'Permission denied' });
    return;
  }

  const { title, description, answer_time, rules, category_ids } = req.body;
  quizModel.update(quiz.id, { title, description, answer_time, rules });

  if (category_ids && Array.isArray(category_ids)) {
    const db = require('../config/db').getDb();
    db.prepare('DELETE FROM quiz_categories WHERE quiz_id = ?').run(quiz.id);
    quizModel.setCategories(quiz.id, category_ids);
  }

  res.json(quizModel.findById(quiz.id));
});

router.delete('/:id', requireRole('organizer'), (req: Request, res: Response): void => {
  const quiz = quizModel.findById(Number(req.params.id));
  if (!quiz) {
    res.status(404).json({ message: 'Quiz not found' });
    return;
  }
  if (quiz.creator_id !== req.user!.id) {
    res.status(403).json({ message: 'Permission denied' });
    return;
  }

  quizModel.remove(quiz.id);
  res.json({ message: 'Deleted successfully' });
});

router.post('/join-by-code', requireRole('participant'), (req: Request, res: Response): void => {
  const { room_code } = req.body;
  if (!room_code) {
    res.status(400).json({ message: 'Please enter a room code' });
    return;
  }

  const quiz = quizModel.findByRoomCode(room_code.toUpperCase());
  if (!quiz) {
    res.status(404).json({ message: 'Invalid room code' });
    return;
  }

  if (quiz.status === 'finished') {
    res.status(400).json({ message: 'This quiz has already ended' });
    return;
  }

  let session = sessionModel.findActiveByQuizId(quiz.id);
  if (!session) {
    const { id } = sessionModel.create(quiz.id);
    session = sessionModel.findById(id);
  }

  sessionModel.addParticipant(session!.id, req.user!.id);
  res.json({ quiz, session });
});

router.get('/session/:sessionId/participants', (req: Request, res: Response): void => {
  const participants = sessionModel.getParticipants(Number(req.params.sessionId));
  res.json(participants);
});

export default router;

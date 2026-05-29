import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as questionModel from '../models/questionModel';
import * as quizModel from '../models/quizModel';
import { authMiddleware, requireRole } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();
router.use(authMiddleware);

const optionSchema = z.object({
  content: z.string().min(1),
  is_correct: z.boolean(),
  order_label: z.string(),
});

const createQuestionSchema = z.object({
  quiz_id: z.number(),
  type: z.enum(['single_choice', 'multi_choice']),
  content: z.string().min(1).max(1000),
  image_url: z.string().optional(),
  points: z.number().min(1).max(100),
  order_num: z.number(),
  options: z.array(optionSchema).min(2).max(6),
});

function verifyQuizOwner(req: Request, quizId: number): boolean {
  const quiz = quizModel.findById(quizId);
  if (!quiz) return false;
  return quiz.creator_id === req.user!.id;
}

router.get('/quiz/:quizId', (req: Request, res: Response): void => {
  const questions = questionModel.findByQuizId(Number(req.params.quizId));
  const quiz = quizModel.findById(Number(req.params.quizId));
  const isOwner = quiz && quiz.creator_id === req.user!.id;

  if (!isOwner) {
    const sanitized = questions.map((q) => ({
      ...q,
      options: q.options.map((o) => ({ ...o, is_correct: undefined })),
    }));
    res.json(sanitized);
    return;
  }

  res.json(questions);
});

router.post('/', requireRole('organizer'), (req: Request, res: Response): void => {
  try {
    const data = createQuestionSchema.parse(req.body);

    if (!verifyQuizOwner(req, data.quiz_id)) {
      res.status(403).json({ message: 'Permission denied' });
      return;
    }

    const { id } = questionModel.create({
      quiz_id: data.quiz_id,
      type: data.type,
      content: data.content,
      image_url: data.image_url,
      points: data.points,
      order_num: data.order_num,
    });

    questionModel.createOptions(id, data.options);
    const question = questionModel.findById(id);
    res.status(201).json(question);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ message: 'Input validation failed', errors: err.errors });
      return;
    }
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', requireRole('organizer'), (req: Request, res: Response): void => {
  const question = questionModel.findById(Number(req.params.id));
  if (!question) {
    res.status(404).json({ message: 'Question not found' });
    return;
  }

  if (!verifyQuizOwner(req, question.quiz_id)) {
    res.status(403).json({ message: 'Permission denied' });
    return;
  }

  const { type, content, image_url, points, order_num, options } = req.body;
  questionModel.update(question.id, { type, content, image_url, points, order_num });

  if (options && Array.isArray(options)) {
    questionModel.updateOptions(question.id, options);
  }

  res.json(questionModel.findById(question.id));
});

router.delete('/:id', requireRole('organizer'), (req: Request, res: Response): void => {
  const question = questionModel.findById(Number(req.params.id));
  if (!question) {
    res.status(404).json({ message: 'Question not found' });
    return;
  }

  if (!verifyQuizOwner(req, question.quiz_id)) {
    res.status(403).json({ message: 'Permission denied' });
    return;
  }

  questionModel.remove(question.id);
  res.json({ message: 'Deleted successfully' });
});

router.post('/:id/image', requireRole('organizer'), upload.single('image'), (req: Request, res: Response): void => {
  const question = questionModel.findById(Number(req.params.id));
  if (!question) {
    res.status(404).json({ message: 'Question not found' });
    return;
  }

  if (!verifyQuizOwner(req, question.quiz_id)) {
    res.status(403).json({ message: 'Permission denied' });
    return;
  }

  if (!req.file) {
    res.status(400).json({ message: 'Please select an image file' });
    return;
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  questionModel.update(question.id, { image_url: imageUrl });

  res.json({ image_url: imageUrl });
});

export default router;

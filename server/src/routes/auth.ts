import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import * as userModel from '../models/userModel';
import { authMiddleware, JWT_SECRET } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  username: z.string().min(2).max(30),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['participant', 'organizer']),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = registerSchema.parse(req.body);

    if (userModel.findByEmail(data.email)) {
      res.status(400).json({ message: 'This email is already registered' });
      return;
    }
    if (userModel.findByUsername(data.username)) {
      res.status(400).json({ message: 'This username is already taken' });
      return;
    }

    const password_hash = await bcrypt.hash(data.password, 10);
    const { id } = userModel.create({
      username: data.username,
      email: data.email,
      password_hash,
      role: data.role,
    });

    const token = jwt.sign(
      { id, username: data.username, role: data.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id, username: data.username, email: data.email, role: data.role, avatar_url: null, created_at: new Date().toISOString() },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ message: 'Input validation failed', errors: err.errors });
      return;
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const data = loginSchema.parse(req.body);

    const user = userModel.findByEmail(data.email);
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(data.password, user.password_hash);
    if (!valid) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ message: 'Input validation failed', errors: err.errors });
      return;
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req: Request, res: Response): void => {
  const user = userModel.findById(req.user!.id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ user });
});

export default router;

import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(30, 'Username must be at most 30 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['participant', 'organizer']),
});

export const quizSchema = z.object({
  title: z.string().min(1, 'Please enter a quiz title').max(100, 'Title must be at most 100 characters'),
  description: z.string().max(500).optional(),
  answer_time: z.number().min(5, 'Answer time must be at least 5 seconds').max(300, 'Answer time must be at most 300 seconds'),
  category_ids: z.array(z.number()).min(1, 'Please select at least one category'),
  rules: z.string().max(1000).optional(),
});

export const questionSchema = z.object({
  quiz_id: z.number(),
  type: z.enum(['single_choice', 'multi_choice']),
  content: z.string().min(1, 'Please enter the question text').max(1000),
  points: z.number().min(1, 'Points must be at least 1').max(100, 'Points must be at most 100'),
  order_num: z.number(),
  options: z
    .array(
      z.object({
        content: z.string().min(1, 'Option content cannot be empty'),
        is_correct: z.boolean(),
        order_label: z.string(),
      })
    )
    .min(2, 'At least 2 options required')
    .max(6, 'At most 6 options allowed'),
}).refine((data) => data.options.some((o) => o.is_correct), {
  message: 'At least one correct answer is required',
});

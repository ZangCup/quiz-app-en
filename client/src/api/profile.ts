import api from './axios';
import type { Quiz, QuizSession, ParticipantAnswer } from '../types';

export interface ProfileData {
  user: {
    id: number;
    username: string;
    email: string;
    role: string;
    avatar_url: string | null;
    created_at: string;
  };
  stats: {
    total_participations: number;
    total_quizzes_created: number;
    highest_score: number;
    average_score: number;
  };
}

export interface ParticipationRecord {
  session_id: number;
  quiz_id: number;
  quiz_title: string;
  score: number;
  correct_count: number;
  total_participants: number;
  session_created_at: string;
  quiz_room_code: string;
  rank: number;
}

export async function getProfile(): Promise<ProfileData> {
  const res = await api.get('/profile/me');
  return res.data;
}

export async function getParticipations(): Promise<ParticipationRecord[]> {
  const res = await api.get('/profile/participations');
  return res.data;
}

export async function getParticipationDetail(sessionId: number): Promise<{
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
}> {
  const res = await api.get(`/profile/participation/${sessionId}/detail`);
  return res.data;
}

export async function getMyQuizzes(): Promise<Quiz[]> {
  const res = await api.get('/profile/quizzes');
  return res.data;
}

export async function updateProfile(data: { username?: string }): Promise<void> {
  await api.put('/profile/update', data);
}

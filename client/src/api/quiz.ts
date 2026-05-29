import api from './axios';
import type { Quiz, CreateQuizPayload, QuizSession, SessionParticipant } from '../types';

export async function getQuizzes(): Promise<Quiz[]> {
  const res = await api.get('/quiz');
  return res.data;
}

export async function getQuizById(id: number): Promise<Quiz> {
  const res = await api.get(`/quiz/${id}`);
  return res.data;
}

export async function createQuiz(payload: CreateQuizPayload): Promise<Quiz> {
  const res = await api.post('/quiz', payload);
  return res.data;
}

export async function updateQuiz(id: number, payload: Partial<CreateQuizPayload>): Promise<Quiz> {
  const res = await api.put(`/quiz/${id}`, payload);
  return res.data;
}

export async function deleteQuiz(id: number): Promise<void> {
  await api.delete(`/quiz/${id}`);
}

export async function joinByCode(roomCode: string): Promise<{ quiz: Quiz; session: QuizSession }> {
  const res = await api.post('/quiz/join-by-code', { room_code: roomCode });
  return res.data;
}

export async function getSessionParticipants(sessionId: number): Promise<SessionParticipant[]> {
  const res = await api.get(`/quiz/session/${sessionId}/participants`);
  return res.data;
}

export async function startSession(sessionId: number): Promise<void> {
  await api.post(`/quiz/session/${sessionId}/start`);
}

export async function getCategories(): Promise<{ id: number; name: string }[]> {
  const res = await api.get('/quiz/categories');
  return res.data;
}

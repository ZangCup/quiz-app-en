import api from './axios';
import type { Question, CreateQuestionPayload } from '../types';

export async function getQuestions(quizId: number): Promise<Question[]> {
  const res = await api.get(`/question/quiz/${quizId}`);
  return res.data;
}

export async function createQuestion(payload: CreateQuestionPayload): Promise<Question> {
  const res = await api.post('/question', payload);
  return res.data;
}

export async function updateQuestion(id: number, payload: Partial<CreateQuestionPayload>): Promise<Question> {
  const res = await api.put(`/question/${id}`, payload);
  return res.data;
}

export async function deleteQuestion(id: number): Promise<void> {
  await api.delete(`/question/${id}`);
}

export async function uploadQuestionImage(questionId: number, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post(`/question/${questionId}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.image_url;
}

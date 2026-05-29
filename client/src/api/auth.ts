import api from './axios';
import type { LoginPayload, RegisterPayload, AuthResponse, User } from '../types';

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const res = await api.post('/auth/login', payload);
  return res.data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await api.post('/auth/register', payload);
  return res.data;
}

export async function getMe(): Promise<{ user: User }> {
  const res = await api.get('/auth/me');
  return res.data;
}

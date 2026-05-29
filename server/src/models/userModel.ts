import { getDb } from '../config/db';

export interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: 'participant' | 'organizer';
  avatar_url: string | null;
  created_at: string;
}

export function findByEmail(email: string): UserRow | undefined {
  return getDb().prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
}

export function findById(id: number): UserRow | undefined {
  return getDb().prepare('SELECT id, username, email, role, avatar_url, created_at FROM users WHERE id = ?').get(id) as UserRow | undefined;
}

export function create(user: {
  username: string;
  email: string;
  password_hash: string;
  role: string;
}): { id: number } {
  const result = getDb()
    .prepare('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(user.username, user.email, user.password_hash, user.role);
  return { id: Number(result.lastInsertRowid) };
}

export function findByUsername(username: string): UserRow | undefined {
  return getDb().prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
}

export function updateProfile(id: number, data: { username?: string; avatar_url?: string }): void {
  const fields: string[] = [];
  const values: unknown[] = [];
  if (data.username) {
    fields.push('username = ?');
    values.push(data.username);
  }
  if (data.avatar_url !== undefined) {
    fields.push('avatar_url = ?');
    values.push(data.avatar_url);
  }
  if (fields.length > 0) {
    values.push(id);
    getDb().prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

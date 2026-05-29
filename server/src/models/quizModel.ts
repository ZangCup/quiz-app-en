import { getDb } from '../config/db';

export interface QuizRow {
  id: number;
  title: string;
  description: string | null;
  creator_id: number;
  room_code: string;
  answer_time: number;
  status: string;
  max_participants: number | null;
  rules: string | null;
  created_at: string;
  updated_at: string;
}

export function create(data: {
  title: string;
  description?: string;
  creator_id: number;
  room_code: string;
  answer_time: number;
  rules?: string;
}): { id: number } {
  const result = getDb()
    .prepare(
      'INSERT INTO quizzes (title, description, creator_id, room_code, answer_time, rules) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(data.title, data.description || null, data.creator_id, data.room_code, data.answer_time, data.rules || null);
  return { id: Number(result.lastInsertRowid) };
}

export function findById(id: number): QuizRow | undefined {
  return getDb().prepare('SELECT * FROM quizzes WHERE id = ?').get(id) as QuizRow | undefined;
}

export function findByCreatorId(creatorId: number): QuizRow[] {
  return getDb()
    .prepare('SELECT * FROM quizzes WHERE creator_id = ? ORDER BY created_at DESC')
    .all(creatorId) as QuizRow[];
}

export function findByRoomCode(roomCode: string): QuizRow | undefined {
  return getDb().prepare('SELECT * FROM quizzes WHERE room_code = ?').get(roomCode) as QuizRow | undefined;
}

export function update(id: number, data: {
  title?: string;
  description?: string;
  answer_time?: number;
  status?: string;
  rules?: string;
}): void {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    getDb().prepare(`UPDATE quizzes SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function remove(id: number): void {
  getDb().prepare('DELETE FROM quizzes WHERE id = ?').run(id);
}

export function setCategories(quizId: number, categoryIds: number[]): void {
  const stmt = getDb().prepare('INSERT INTO quiz_categories (quiz_id, category_id) VALUES (?, ?)');
  for (const catId of categoryIds) {
    stmt.run(quizId, catId);
  }
}

export function getCategories(quizId: number): { id: number; name: string }[] {
  return getDb()
    .prepare(
      'SELECT c.id, c.name FROM categories c JOIN quiz_categories qc ON c.id = qc.category_id WHERE qc.quiz_id = ?'
    )
    .all(quizId) as { id: number; name: string }[];
}

export function getAllCategories(): { id: number; name: string; description: string | null }[] {
  return getDb().prepare('SELECT * FROM categories ORDER BY id').all() as {
    id: number;
    name: string;
    description: string | null;
  }[];
}

export function updateRoomCode(id: number, roomCode: string): void {
  getDb().prepare('UPDATE quizzes SET room_code = ? WHERE id = ?').run(roomCode, id);
}

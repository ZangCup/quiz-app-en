import { getDb } from '../config/db';

export interface QuestionRow {
  id: number;
  quiz_id: number;
  type: string;
  content: string;
  image_url: string | null;
  points: number;
  order_num: number;
  created_at: string;
}

export interface OptionRow {
  id: number;
  question_id: number;
  content: string;
  is_correct: number;
  order_label: string;
}

export function create(data: {
  quiz_id: number;
  type: string;
  content: string;
  image_url?: string;
  points: number;
  order_num: number;
}): { id: number } {
  const result = getDb()
    .prepare(
      'INSERT INTO questions (quiz_id, type, content, image_url, points, order_num) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(data.quiz_id, data.type, data.content, data.image_url || null, data.points, data.order_num);
  return { id: Number(result.lastInsertRowid) };
}

export function createOptions(questionId: number, options: {
  content: string;
  is_correct: boolean;
  order_label: string;
}[]): void {
  const stmt = getDb().prepare(
    'INSERT INTO question_options (question_id, content, is_correct, order_label) VALUES (?, ?, ?, ?)'
  );
  for (const opt of options) {
    stmt.run(questionId, opt.content, opt.is_correct ? 1 : 0, opt.order_label);
  }
}

export function findByQuizId(quizId: number): (QuestionRow & { options: OptionRow[] })[] {
  const questions = getDb()
    .prepare('SELECT * FROM questions WHERE quiz_id = ? ORDER BY order_num')
    .all(quizId) as QuestionRow[];

  return questions.map((q) => {
    const options = getDb()
      .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_label')
      .all(q.id) as OptionRow[];
    return { ...q, options };
  });
}

export function findById(id: number): (QuestionRow & { options: OptionRow[] }) | undefined {
  const q = getDb().prepare('SELECT * FROM questions WHERE id = ?').get(id) as QuestionRow | undefined;
  if (!q) return undefined;
  const options = getDb()
    .prepare('SELECT * FROM question_options WHERE question_id = ? ORDER BY order_label')
    .all(q.id) as OptionRow[];
  return { ...q, options };
}

export function update(id: number, data: {
  type?: string;
  content?: string;
  image_url?: string;
  points?: number;
  order_num?: number;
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
    values.push(id);
    getDb().prepare(`UPDATE questions SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function updateOptions(questionId: number, options: {
  content: string;
  is_correct: boolean;
  order_label: string;
}[]): void {
  getDb().prepare('DELETE FROM question_options WHERE question_id = ?').run(questionId);
  createOptions(questionId, options);
}

export function remove(id: number): void {
  getDb().prepare('DELETE FROM questions WHERE id = ?').run(id);
}

export function getQuestionCount(quizId: number): number {
  const row = getDb()
    .prepare('SELECT COUNT(*) as count FROM questions WHERE quiz_id = ?')
    .get(quizId) as { count: number };
  return row.count;
}

export function getMaxOrderNum(quizId: number): number {
  const row = getDb()
    .prepare('SELECT MAX(order_num) as max_order FROM questions WHERE quiz_id = ?')
    .get(quizId) as { max_order: number | null };
  return row.max_order ?? 0;
}

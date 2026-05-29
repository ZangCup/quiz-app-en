import { getDb } from '../config/db';

export interface SessionRow {
  id: number;
  quiz_id: number;
  status: string;
  current_question_index: number;
  question_started_at: string | null;
  created_at: string;
}

export function create(quizId: number): { id: number } {
  const result = getDb()
    .prepare('INSERT INTO quiz_sessions (quiz_id) VALUES (?)')
    .run(quizId);
  return { id: Number(result.lastInsertRowid) };
}

export function findActiveByQuizId(quizId: number): SessionRow | undefined {
  return getDb()
    .prepare("SELECT * FROM quiz_sessions WHERE quiz_id = ? AND status != 'finished' ORDER BY created_at DESC LIMIT 1")
    .get(quizId) as SessionRow | undefined;
}

export function findById(id: number): SessionRow | undefined {
  return getDb().prepare('SELECT * FROM quiz_sessions WHERE id = ?').get(id) as SessionRow | undefined;
}

export function updateStatus(id: number, status: string): void {
  getDb().prepare('UPDATE quiz_sessions SET status = ? WHERE id = ?').run(status, id);
}

export function setCurrentQuestion(id: number, index: number): void {
  getDb()
    .prepare("UPDATE quiz_sessions SET current_question_index = ?, question_started_at = datetime('now') WHERE id = ?")
    .run(index, id);
}

export function addParticipant(sessionId: number, userId: number): void {
  getDb()
    .prepare('INSERT OR IGNORE INTO session_participants (session_id, user_id) VALUES (?, ?)')
    .run(sessionId, userId);
}

export function getParticipants(sessionId: number): Array<{
  id: number;
  session_id: number;
  user_id: number;
  total_score: number;
  correct_count: number;
  joined_at: string;
  username: string;
}> {
  return getDb()
    .prepare(
      `SELECT sp.*, u.username FROM session_participants sp
       JOIN users u ON sp.user_id = u.id
       WHERE sp.session_id = ? ORDER BY sp.total_score DESC`
    )
    .all(sessionId) as Array<{
    id: number;
    session_id: number;
    user_id: number;
    total_score: number;
    correct_count: number;
    joined_at: string;
    username: string;
  }>;
}

export function recordAnswer(data: {
  session_id: number;
  user_id: number;
  question_id: number;
  selected_options: string;
  is_correct: number;
  points_earned: number;
  answer_time_ms: number | null;
}): void {
  getDb()
    .prepare(
      `INSERT OR IGNORE INTO participant_answers (session_id, user_id, question_id, selected_options, is_correct, points_earned, answer_time_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(data.session_id, data.user_id, data.question_id, data.selected_options, data.is_correct, data.points_earned, data.answer_time_ms);
}

export function updateParticipantScore(sessionId: number, userId: number, isCorrect: boolean, points: number): void {
  const additionalCorrect = isCorrect ? 1 : 0;
  getDb()
    .prepare(
      'UPDATE session_participants SET total_score = total_score + ?, correct_count = correct_count + ? WHERE session_id = ? AND user_id = ?'
    )
    .run(points, additionalCorrect, sessionId, userId);
}

export function hasAnswered(sessionId: number, userId: number, questionId: number): boolean {
  const row = getDb()
    .prepare('SELECT COUNT(*) as count FROM participant_answers WHERE session_id = ? AND user_id = ? AND question_id = ?')
    .get(sessionId, userId, questionId) as { count: number };
  return row.count > 0;
}

export function getLeaderboard(sessionId: number): Array<{
  user_id: number;
  username: string;
  total_score: number;
  correct_count: number;
}> {
  return getDb()
    .prepare(
      `SELECT sp.user_id, u.username, sp.total_score, sp.correct_count
       FROM session_participants sp
       JOIN users u ON sp.user_id = u.id
       WHERE sp.session_id = ?
       ORDER BY sp.total_score DESC, sp.correct_count DESC`
    )
    .all(sessionId) as Array<{
    user_id: number;
    username: string;
    total_score: number;
    correct_count: number;
  }>;
}

export function getParticipationsByUser(userId: number): Array<{
  session_id: number;
  quiz_id: number;
  quiz_title: string;
  score: number;
  correct_count: number;
  total_participants: number;
  session_created_at: string;
  quiz_room_code: string;
  rank: number;
}> {
  return getDb()
    .prepare(
      `SELECT sp.session_id, qs.quiz_id, q.title as quiz_title, sp.total_score as score, sp.correct_count,
              (SELECT COUNT(*) FROM session_participants WHERE session_id = sp.session_id) as total_participants,
              (SELECT COUNT(*) FROM session_participants sp2 WHERE sp2.session_id = sp.session_id AND sp2.total_score > sp.total_score) + 1 as rank,
              qs.created_at as session_created_at, q.room_code as quiz_room_code
       FROM session_participants sp
       JOIN quiz_sessions qs ON sp.session_id = qs.id
       JOIN quizzes q ON qs.quiz_id = q.id
       WHERE sp.user_id = ?
       ORDER BY qs.created_at DESC`
    )
    .all(userId) as Array<{
    session_id: number;
    quiz_id: number;
    quiz_title: string;
    score: number;
    correct_count: number;
    total_participants: number;
    session_created_at: string;
    quiz_room_code: string;
    rank: number;
  }>;
}

export function getParticipantAnswers(sessionId: number, userId: number): Array<{
  id: number;
  question_id: number;
  selected_options: string;
  is_correct: number;
  points_earned: number;
  answer_time_ms: number | null;
  answered_at: string;
}> {
  return getDb()
    .prepare(
      'SELECT id, question_id, selected_options, is_correct, points_earned, answer_time_ms, answered_at FROM participant_answers WHERE session_id = ? AND user_id = ? ORDER BY id'
    )
    .all(sessionId, userId) as Array<{
    id: number;
    question_id: number;
    selected_options: string;
    is_correct: number;
    points_earned: number;
    answer_time_ms: number | null;
    answered_at: string;
  }>;
}

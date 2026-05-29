import { getDb } from '../config/db';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // exclude easily confused chars 0/O/1/I

export function generateRoomCode(): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += CHARS[Math.floor(Math.random() * CHARS.length)];
    }

    const existing = getDb()
      .prepare("SELECT id FROM quizzes WHERE room_code = ? AND status IN ('draft', 'published', 'active')")
      .get(code);

    if (!existing) {
      return code;
    }
  }
  throw new Error('Failed to generate unique room code');
}

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: Database.Database;

export function initDb(): void {
  const dataDir = path.join(__dirname, '..', '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'quiz.db');
  db = new Database(dbPath);

  // Enable WAL mode for better concurrent performance
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'participant' CHECK(role IN ('participant', 'organizer')),
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      creator_id INTEGER NOT NULL REFERENCES users(id),
      room_code TEXT NOT NULL UNIQUE,
      answer_time INTEGER NOT NULL DEFAULT 30,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'active', 'finished')),
      max_participants INTEGER,
      rules TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS quiz_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK(type IN ('single_choice', 'multi_choice')),
      content TEXT NOT NULL,
      image_url TEXT,
      points INTEGER NOT NULL DEFAULT 10,
      order_num INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS question_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      order_label TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quiz_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL REFERENCES quizzes(id),
      status TEXT NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting', 'active', 'finished')),
      current_question_index INTEGER DEFAULT 0,
      question_started_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS session_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES quiz_sessions(id),
      user_id INTEGER NOT NULL REFERENCES users(id),
      total_score INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(session_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS participant_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES quiz_sessions(id),
      user_id INTEGER NOT NULL REFERENCES users(id),
      question_id INTEGER NOT NULL REFERENCES questions(id),
      selected_options TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      points_earned INTEGER NOT NULL DEFAULT 0,
      answer_time_ms INTEGER,
      answered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(session_id, user_id, question_id)
    );
  `);

  // Insert default categories if table is empty
  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (catCount.count === 0) {
    const insertCat = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
    const categories = [
      ['Mathematics', 'Math-related questions'],
      ['Science', 'Physics, Chemistry, Biology, etc.'],
      ['History', 'World history and Chinese history'],
      ['Geography', 'World geography and Chinese geography'],
      ['Literature', 'Chinese and foreign literature'],
      ['General Knowledge', 'Everyday knowledge'],
      ['Programming', 'Computer programming and technology'],
      ['Entertainment', 'Movies, music, games, etc.'],
    ];
    for (const [name, desc] of categories) {
      insertCat.run(name, desc);
    }
  }

  console.log(`Database initialized at ${dbPath}`);
}

export function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return db;
}

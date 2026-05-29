export interface User {
  id: number;
  username: string;
  email: string;
  role: 'participant' | 'organizer';
  avatar_url: string | null;
  created_at: string;
}

export interface Quiz {
  id: number;
  title: string;
  description: string | null;
  creator_id: number;
  room_code: string;
  answer_time: number;
  status: 'draft' | 'published' | 'active' | 'finished';
  max_participants: number | null;
  rules: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface Question {
  id: number;
  quiz_id: number;
  type: 'single_choice' | 'multi_choice';
  content: string;
  image_url: string | null;
  points: number;
  order_num: number;
  options: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  question_id: number;
  content: string;
  is_correct: number;
  order_label: string;
}

export interface QuizSession {
  id: number;
  quiz_id: number;
  status: 'waiting' | 'active' | 'finished';
  current_question_index: number;
  question_started_at: string | null;
  created_at: string;
}

export interface SessionParticipant {
  id: number;
  session_id: number;
  user_id: number;
  total_score: number;
  correct_count: number;
  joined_at: string;
  username?: string;
}

export interface ParticipantAnswer {
  id: number;
  session_id: number;
  user_id: number;
  question_id: number;
  selected_options: string;
  is_correct: number;
  points_earned: number;
  answer_time_ms: number | null;
  answered_at: string;
}

export interface LeaderboardEntry {
  user_id: number;
  username: string;
  total_score: number;
  correct_count: number;
  rank: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: 'participant' | 'organizer';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateQuizPayload {
  title: string;
  description?: string;
  answer_time: number;
  category_ids: number[];
  rules?: string;
}

export interface CreateQuestionPayload {
  quiz_id: number;
  type: 'single_choice' | 'multi_choice';
  content: string;
  image_url?: string;
  points: number;
  order_num: number;
  options: {
    content: string;
    is_correct: boolean;
    order_label: string;
  }[];
}

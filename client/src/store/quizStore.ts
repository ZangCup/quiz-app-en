import { create } from 'zustand';
import type { Quiz, Question, QuizSession } from '../types';

interface QuizState {
  quizzes: Quiz[];
  currentQuiz: Quiz | null;
  questions: Question[];
  currentQuestion: Question | null;
  currentSession: QuizSession | null;
  setQuizzes: (quizzes: Quiz[]) => void;
  setCurrentQuiz: (quiz: Quiz | null) => void;
  setQuestions: (questions: Question[]) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setCurrentSession: (session: QuizSession | null) => void;
  addQuiz: (quiz: Quiz) => void;
  removeQuiz: (id: number) => void;
  addQuestion: (question: Question) => void;
  removeQuestion: (id: number) => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  quizzes: [],
  currentQuiz: null,
  questions: [],
  currentQuestion: null,
  currentSession: null,
  setQuizzes: (quizzes) => set({ quizzes }),
  setCurrentQuiz: (quiz) => set({ currentQuiz: quiz }),
  setQuestions: (questions) => set({ questions }),
  setCurrentQuestion: (question) => set({ currentQuestion: question }),
  setCurrentSession: (session) => set({ currentSession: session }),
  addQuiz: (quiz) => set((s) => ({ quizzes: [quiz, ...s.quizzes] })),
  removeQuiz: (id) => set((s) => ({ quizzes: s.quizzes.filter((q) => q.id !== id) })),
  addQuestion: (q) => set((s) => ({ questions: [...s.questions, q] })),
  removeQuestion: (id) => set((s) => ({ questions: s.questions.filter((q) => q.id !== id) })),
}));

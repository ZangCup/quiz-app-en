import { create } from 'zustand';
import type { Question, LeaderboardEntry, SessionParticipant } from '../types';

interface SocketState {
  connected: boolean;
  sessionId: number | null;
  participants: SessionParticipant[];
  currentQuestion: Question | null;
  questionNumber: number;
  totalQuestions: number;
  timeLeft: number;
  totalTime: number;
  canAnswer: boolean;
  leaderboard: LeaderboardEntry[];
  questionResult: { correctOptionIds: string[]; correctCount: number; totalAnswers: number } | null;
  quizFinished: boolean;
  finalLeaderboard: LeaderboardEntry[];

  setConnected: (c: boolean) => void;
  setSessionId: (id: number) => void;
  setParticipants: (p: SessionParticipant[]) => void;
  addParticipant: (p: SessionParticipant) => void;
  removeParticipant: (userId: number) => void;
  setCurrentQuestion: (q: Question | null, num: number, total: number, time: number) => void;
  setTimeLeft: (t: number) => void;
  setCanAnswer: (c: boolean) => void;
  setLeaderboard: (l: LeaderboardEntry[]) => void;
  setQuestionResult: (r: { correctOptionIds: string[]; correctCount: number; totalAnswers: number } | null) => void;
  setQuizFinished: (f: boolean, l?: LeaderboardEntry[]) => void;
  setTotalQuestions: (n: number) => void;
  reset: () => void;
}

const initialState = {
  connected: false,
  sessionId: null as number | null,
  participants: [] as SessionParticipant[],
  currentQuestion: null as Question | null,
  questionNumber: 0,
  totalQuestions: 0,
  timeLeft: 30,
  totalTime: 30,
  canAnswer: false,
  leaderboard: [] as LeaderboardEntry[],
  questionResult: null as { correctOptionIds: string[]; correctCount: number; totalAnswers: number } | null,
  quizFinished: false,
  finalLeaderboard: [] as LeaderboardEntry[],
};

export const useSocketStore = create<SocketState>((set) => ({
  ...initialState,

  setConnected: (connected) => set({ connected }),
  setSessionId: (sessionId) => set({ sessionId }),
  setParticipants: (participants) => set({ participants }),
  addParticipant: (p) =>
    set((s) => ({
      participants: s.participants.some((x) => x.user_id === p.user_id)
        ? s.participants
        : [...s.participants, p],
    })),
  removeParticipant: (userId) =>
    set((s) => ({
      participants: s.participants.filter((p) => p.user_id !== userId),
    })),
  setCurrentQuestion: (question, questionNumber, totalQuestions, totalTime) =>
    set({
      currentQuestion: question,
      questionNumber,
      totalQuestions,
      timeLeft: totalTime,
      totalTime,
      canAnswer: true,
      questionResult: null,
    }),
  setTimeLeft: (timeLeft) => set({ timeLeft }),
  setCanAnswer: (canAnswer) => set({ canAnswer }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setQuestionResult: (questionResult) => set({ questionResult, canAnswer: false }),
  setQuizFinished: (quizFinished, finalLeaderboard) =>
    set({ quizFinished, finalLeaderboard: finalLeaderboard || [], canAnswer: false }),
  setTotalQuestions: (totalQuestions) => set({ totalQuestions }),
  reset: () => set(initialState),
}));

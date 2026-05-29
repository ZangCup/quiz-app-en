import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSocketStore } from '../store/socketStore';
import { useAuthStore } from '../store/authStore';
import type { Question, LeaderboardEntry, SessionParticipant } from '../types';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function useSocket(roomCode?: string) {
  const { token } = useAuthStore();
  const store = useSocketStore();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token) return;


    const s = io('/quiz', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socket = s;
    socketRef.current = s;

    s.on('connect', () => {
      store.setConnected(true);
      if (roomCode) {
        s.emit('join-room', { roomCode });
      }
    });

    s.on('disconnect', () => {
      store.setConnected(false);
    });

    s.on('room-joined', (data: { sessionId: number; participants: SessionParticipant[]; quizTitle: string }) => {
      store.setSessionId(data.sessionId);
      store.setParticipants(data.participants);
    });

    s.on('participant-joined', (participant: SessionParticipant) => {
      store.addParticipant(participant);
    });

    s.on('participant-left', (data: { userId: number }) => {
      store.removeParticipant(data.userId);
    });

    s.on(
      'question-show',
      (data: {
        question: Question;
        questionNumber: number;
        totalQuestions: number;
        timeLimit: number;
      }) => {
        store.setCurrentQuestion(data.question, data.questionNumber, data.totalQuestions, data.timeLimit);
      }
    );

    s.on('question-end', (data: { correctOptionIds: string[]; correctCount: number; totalAnswers: number }) => {
      store.setQuestionResult(data);
    });

    s.on('leaderboard-update', (data: { leaderboard: LeaderboardEntry[] }) => {
      store.setLeaderboard(data.leaderboard);
    });

    s.on('quiz-finished', (data: { finalLeaderboard: LeaderboardEntry[] }) => {
      store.setQuizFinished(true, data.finalLeaderboard);
    });

    s.on('quiz-started', (data: { totalQuestions: number }) => {
      store.setCurrentQuestion(null, 0, data.totalQuestions, 0);
    });

    return () => {
      s.disconnect();
      socket = null;
      store.reset();
    };
  }, [token, roomCode]);

  const joinRoom = useCallback(
    (code: string) => {
      socketRef.current?.emit('join-room', { roomCode: code });
    },
    []
  );

  const submitAnswer = useCallback(
    (sessionId: number, questionId: number, selectedOptions: string[]) => {
      socketRef.current?.emit('submit-answer', { sessionId, questionId, selectedOptions });
    },
    []
  );

  const organizerAction = useCallback(
    (sessionId: number, action: 'start' | 'next' | 'finish') => {
      socketRef.current?.emit('organizer-action', { sessionId, action });
    },
    []
  );

  return { ...store, joinRoom, submitAnswer, organizerAction, socket: socketRef.current };
}

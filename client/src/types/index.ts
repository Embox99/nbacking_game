export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type GameModeName = 'dual' | 'triple' | 'quad';

export interface Session {
  _id: string;
  mode: GameModeName;
  nLevel: number;
  totalTrials: number;
  positionScore: number;
  audioScore: number;
  colorScore: number;
  shapeScore: number;
  overallScore: number;
  positionHits: number;
  positionMisses: number;
  positionFalseAlarms: number;
  audioHits: number;
  audioMisses: number;
  audioFalseAlarms: number;
  colorHits: number;
  colorMisses: number;
  colorFalseAlarms: number;
  shapeHits: number;
  shapeMisses: number;
  shapeFalseAlarms: number;
  durationSeconds: number;
  createdAt: string;
}

export interface SessionPayload {
  mode: GameModeName;
  nLevel: number;
  totalTrials: number;
  positionScore: number;
  audioScore: number;
  colorScore: number;
  shapeScore: number;
  overallScore: number;
  positionHits: number;
  positionMisses: number;
  positionFalseAlarms: number;
  audioHits: number;
  audioMisses: number;
  audioFalseAlarms: number;
  colorHits: number;
  colorMisses: number;
  colorFalseAlarms: number;
  shapeHits: number;
  shapeMisses: number;
  shapeFalseAlarms: number;
  durationSeconds: number;
}

export interface Stats {
  total: number;
  avgOverall: number;
  avgPosition: number;
  avgAudio: number;
  avgColor: number;
  avgShape: number;
  bestScore: number;
  highestN: number;
  recentTrend: { overallScore: number; nLevel: number; createdAt: string }[];
}

export type GamePhase = 'idle' | 'countdown' | 'playing' | 'result';

export interface TrialResult {
  posResult: 'correct' | 'miss' | 'false-alarm' | null;
  audResult: 'correct' | 'miss' | 'false-alarm' | null;
  colResult?: 'correct' | 'miss' | 'false-alarm' | null;
  shpResult?: 'correct' | 'miss' | 'false-alarm' | null;
}

export interface GameScore {
  hits: number;
  misses: number;
  falseAlarms: number;
  correct: number;
  possible: number;
}
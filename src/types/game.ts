export type AppTab = 'MAIN' | 'BELAJAR' | 'SKOR' | 'PANDUAN';

export type GamePhase =
  | 'MENU'
  | 'MEMO_EMAK'
  | 'JALAN_KE_WARUNG'
  | 'WARUNG_BU_RT'
  | 'SELESAI';

export type LevelId = 1 | 2 | 3 | 4 | 5;

export type FoodTheme = 'martabak' | 'semangka' | 'pizza' | 'kue';

export type QuestionKind = 'CONVERT_TO_INT' | 'COMPLETE_TO_INT' | 'COMBINE_TO_INT';

export interface FractionValue {
  numerator: number;
  denominator: number;
  wholePrefix?: number; // e.g., for 1 1/2 -> wholePrefix: 1, numerator: 1, denominator: 2
}

export interface AnswerChoice {
  id: string;
  label: string;
  isFraction: boolean;
  intValue?: number;
  fractionValue?: FractionValue;
}

export interface MathQuestion {
  id: string;
  kind: QuestionKind;
  food: FoodTheme;
  foodName: string;
  emakOrderText: string;
  warungPrompt: string;
  // Visual representation inputs
  leftFraction: FractionValue;
  rightFraction?: FractionValue;
  operator?: '+' | '-';
  targetWhole?: number; // For COMPLETE_TO_INT or display target
  correctChoiceId: string;
  choices: AnswerChoice[];
  explanation: string;
  hintText: string;
}

export interface LevelConfig {
  id: LevelId;
  name: string;
  subtitle: string;
  description: string;
  missionsCount: number;
  roadSpeed: number;
  obstacleFrequency: number;
  pointsPerCorrect: number;
}

export interface CharacterProfile {
  id: 'budi' | 'siti';
  name: string;
  shirtColor: string;
  accentColor: string;
  tagline: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  levelId: LevelId;
  levelName: string;
  score: number;
  stars: number;
  correctCount: number;
  totalMissions: number;
  dateLabel: string;
}

export interface MissionHistoryItem {
  missionIndex: number;
  prompt: string;
  isCorrectFirstTry: boolean;
  attempts: number;
  explanation: string;
}

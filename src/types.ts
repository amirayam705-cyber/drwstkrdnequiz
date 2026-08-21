/**
 * QuizMaster Kurd - Comprehensive Quiz & Form Platform Types
 */

export type Language = 'ku' | 'ar' | 'en';
export type ThemeMode = 'dark' | 'light';

export type UserRole = 'teacher' | 'creator' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
}

export type QuestionType = 'multiple_choice' | 'true_false' | 'multi_select' | 'short_answer';

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  options: string[]; // for multiple_choice, true_false, multi_select
  correctOptionIndex: number; // 0, 1, 2, 3 for single choice & true_false
  correctOptionIndices?: number[]; // for multi_select
  correctTextAnswer?: string; // for short_answer
  points: number; // default: 1
  explanation?: string;
  image?: string;
}

export interface CustomButton {
  id: string;
  label: string;
  url: string;
  color?: 'emerald' | 'sky' | 'indigo' | 'amber' | 'rose' | 'slate';
  icon?: 'telegram' | 'website' | 'whatsapp' | 'channel' | 'custom';
  isActive: boolean;
}

export interface QuizSettings {
  timeLimitMinutes: number; // 0 = unlimited, or 5, 10, 15, 30, 45, 60, 90, 120
  passingScorePercent: number; // e.g. 50%
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResultImmediately: boolean;
  showCorrectAnswersAfterSubmission: boolean;
  antiCheatEnabled: boolean; // detect tab switching & window focus loss
  requirePhone: boolean;
  requireGroup: boolean; // e.g. پۆل یان گروپ
  customButtons: CustomButton[];
  customCompletionMessage?: string;
  allowMultipleAttempts?: boolean;
}

export interface Quiz {
  id: string;
  creatorId: string;
  creatorEmail: string;
  creatorName?: string;
  coAdmins?: string[]; // List of co-admin/collaborator emails who can view/manage this quiz & results
  title: string;
  description: string;
  category: string;
  isClosed: boolean; // Whether the exam link is paused/closed by teacher
  questions: Question[];
  totalPoints: number;
  settings: QuizSettings;
  createdAt: string;
  updatedAt: string;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  quizTitle: string;
  participantName: string;
  participantPhone?: string;
  participantGroup?: string;
  answers: Record<string, any>; // questionId -> selected index or text
  score: number;
  totalPossiblePoints: number;
  percentage: number;
  isPassed: boolean;
  timeSpentSeconds: number;
  tabSwitchCount: number;
  submittedAt: string;
}

export interface BulkParseResult {
  questions: Question[];
  totalRecognized: number;
  unparsedSnippet?: string;
}

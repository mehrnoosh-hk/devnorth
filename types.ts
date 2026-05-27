export enum Category {
  ARCHITECTURE = 'System Design and Architecture',
  THINKING = 'System Thinking',
  TECHNICAL = 'Technical Mastery',
  QUALITY = 'Code Quality & Standards',
  SCALABILITY = 'Performance, Scalability & Reliability',
  INCIDENT = 'Debugging & Incident Handling',
  STRATEGY = 'Product Thinking & Business Awareness',
  COMMUNICATION = 'Communication (Technical & Cross-functional)',
  IMPACT = 'Team Impact',
  EXECUTION = 'Operation & Execution',
}

export interface Competency {
  id: string;
  name: string;
  category: Category;
  description: string;
  prompt?: string;
  weight?: number;
  keyBehaviors?: string[];
  questionCount?: number;
}

export interface EvaluationFeedback {
  score: number;
  strengths: string;
  improvements: string;
  aiOriginScore: number; // 0-100: 0 = Human, 100 = AI
  aiOriginReason: string; // Justification for the origin score
}

export interface InterviewSession {
  id?: string;
  competency: Competency;
  roleTitle: string;
  questions: string[];
  criteria: string[];
  currentIndex: number;
  answers: string[];
  feedbacks: (EvaluationFeedback | null)[];
  isComplete: boolean;
  timestamp?: number;
}

export type ViewState = 'DASHBOARD' | 'HISTORY';

// User and Authentication types
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: UserRole;
  organizationId: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
}
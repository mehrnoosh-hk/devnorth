export enum Category {
  TECHNICAL = 'Technical Mastery',
  LEADERSHIP = 'Leadership & People',
  STRATEGY = 'Product & Strategy',
  EXECUTION = 'Execution & Delivery',
  COMMUNICATION = 'Communication'
}

export interface Skill {
  id: string;
  name: string;
  category: Category;
  description: string;
  weight: number; 
  keyBehaviors: string[];
  customPrompt?: string;
  questionCount: number; // Number of questions to generate for this skill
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
  skill: Skill;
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
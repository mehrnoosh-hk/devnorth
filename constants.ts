import { Category, Competency } from './types';
import {
  Building2,
  Brain,
  Code2,
  ShieldCheck,
  Gauge,
  Bug,
  Target,
  MessageSquare,
  Users,
  CheckSquare,
  LucideIcon
} from 'lucide-react';

export const DEFAULT_SKILLS: Competency[] = [
  // Technical
  {
    id: 't1',
    name: 'System Design',
    category: Category.TECHNICAL,
    description: 'Ability to architect scalable, resilient, and maintainable systems.',
    weight: 5,
    keyBehaviors: ['Trade-off analysis', 'Capacity planning', 'Microservices vs Monolith decisions'],
    questionCount: 1
  },
  {
    id: 't2',
    name: 'Code Quality & Standards',
    category: Category.TECHNICAL,
    description: 'Enforcing high standards through reviews, linting, and patterns.',
    weight: 4,
    keyBehaviors: ['Writing clean, testable code', 'Effective code reviews', 'Technical debt management'],
    questionCount: 1
  },
  {
    id: 't3',
    name: 'Debugging & Observability',
    category: Category.TECHNICAL,
    description: 'Diagnosing complex production issues and implementing monitoring.',
    weight: 4,
    keyBehaviors: ['Root cause analysis', 'Setting up SLIs/SLOs', 'Incident management'],
    questionCount: 1
  },
  // Leadership
  {
    id: 'l1',
    name: 'Mentorship',
    category: Category.IMPACT,
    description: 'Growing the team through active coaching and sponsorship.',
    weight: 4,
    keyBehaviors: ['Pair programming', 'Career guidance', 'Delegating to grow others'],
    questionCount: 1
  },
  {
    id: 'l2',
    name: 'Conflict Resolution',
    category: Category.IMPACT,
    description: 'Navigating technical disagreements and interpersonal issues.',
    weight: 3,
    keyBehaviors: ['Disagree and commit', 'Facilitating consensus', 'Psychological safety'],
    questionCount: 1
  },
  // Strategy
  {
    id: 's1',
    name: 'Strategic Thinking',
    category: Category.STRATEGY,
    description: 'Connecting technical decisions to business outcomes.',
    weight: 4,
    keyBehaviors: ['Buy vs Build analysis', 'Understanding ROI', 'Long-term roadmap planning'],
    questionCount: 1
  },
  // Execution
  {
    id: 'e1',
    name: 'Delivery Management',
    category: Category.EXECUTION,
    description: 'Breaking down complex projects and ensuring on-time delivery.',
    weight: 5,
    keyBehaviors: ['Estimation accuracy', 'Risk management', 'Stakeholder updates'],
    questionCount: 1
  },
  // Communication
  {
    id: 'c1',
    name: 'Cross-functional Comms',
    category: Category.COMMUNICATION,
    description: 'Translating technical concepts for non-technical stakeholders.',
    weight: 5,
    keyBehaviors: ['Writing design docs', 'Presenting to leadership', 'Managing expectations'],
    questionCount: 1
  }
];

// Category Icon Mapping
export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  [Category.ARCHITECTURE]: Building2,
  [Category.THINKING]: Brain,
  [Category.TECHNICAL]: Code2,
  [Category.QUALITY]: ShieldCheck,
  [Category.SCALABILITY]: Gauge,
  [Category.INCIDENT]: Bug,
  [Category.STRATEGY]: Target,
  [Category.COMMUNICATION]: MessageSquare,
  [Category.IMPACT]: Users,
  [Category.EXECUTION]: CheckSquare,
};

// Category Color Mapping (Tailwind class names)
export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.ARCHITECTURE]: 'category-architecture',
  [Category.THINKING]: 'category-thinking',
  [Category.TECHNICAL]: 'category-technical',
  [Category.QUALITY]: 'category-quality',
  [Category.SCALABILITY]: 'category-scalability',
  [Category.INCIDENT]: 'category-incident',
  [Category.STRATEGY]: 'category-strategy',
  [Category.COMMUNICATION]: 'category-communication',
  [Category.IMPACT]: 'category-impact',
  [Category.EXECUTION]: 'category-execution',
};
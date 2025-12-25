import { Category, Skill } from './types';

export const DEFAULT_SKILLS: Skill[] = [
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
    category: Category.LEADERSHIP,
    description: 'Growing the team through active coaching and sponsorship.',
    weight: 4,
    keyBehaviors: ['Pair programming', 'Career guidance', 'Delegating to grow others'],
    questionCount: 1
  },
  {
    id: 'l2',
    name: 'Conflict Resolution',
    category: Category.LEADERSHIP,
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
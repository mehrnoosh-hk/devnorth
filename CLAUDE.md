# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**DevNorth** is a React-based technical assessment tool that uses Google's Gemini AI to generate interview questions and evaluate responses for technical and leadership skills. The app helps assess competencies across 5 categories: Technical Mastery, Leadership & People, Product & Strategy, Execution & Delivery, and Communication.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Setup

Set `GEMINI_API_KEY` in `.env.local` to your Gemini API key. The app won't function without this.

## Styling & Design System

### Tailwind CSS (npm-based)
This project uses **npm Tailwind CSS** (not CDN) for production-ready builds with tree-shaking and smaller bundle sizes.

**Configuration files:**
- `tailwind.config.js` - Tailwind configuration
- `postcss.config.js` - PostCSS with `@tailwindcss/postcss` plugin
- `index.css` - Tailwind directives + CSS variables

### CSS Variables (`index.css`)
All design tokens are defined as CSS variables in `index.css` for easy customization:

- **Border Radius**: `--radius-sm` (6px), `--radius-md` (8px), `--radius-lg` (12px)
- **Shadow Opacity**: `--shadow-glow-aqua-opacity`, `--shadow-glow-teal-opacity`
- **Typography**: `--font-weight-bold`, `--font-weight-semibold`, `--letter-spacing-wide`, `--letter-spacing-wider`

These variables are referenced in `tailwind.config.js` and can be adjusted globally by modifying `index.css`.

## Architecture & Key Patterns

### State Management
- All state is managed via React hooks (useState, useEffect, useMemo)
- No external state management library
- Three localStorage keys persist data:
  - `DevNorth_history`: Interview session history
  - `DevNorth_skills`: Custom user-defined skills
  - `DevNorth_matrix_config`: Matrix title and description

### Core Data Flow
1. User selects a skill from the competency matrix (Dashboard view)
2. `handleStartInterview` calls `generateInterviewGuide` from `geminiService.ts`
3. Gemini generates interview questions and evaluation criteria
4. User completes interview in `InterviewSimulator` component
5. `evaluateFullSession` sends all Q&A pairs to Gemini for evaluation
6. Results include scores (1-5), feedback, and AI-origin detection (0-100)
7. Completed sessions are saved to history and can be reviewed

### Component Structure
- `App.tsx`: Main orchestrator, handles routing between Dashboard and History views
- `components/InterviewSimulator.tsx`: Full-screen modal for conducting interviews
- `components/SkillCard.tsx`: Individual skill cards on the dashboard
- `components/CompetencyRadar.tsx`: Radar chart visualization using Recharts
- `components/AddSkillModal.tsx`: Modal for adding/editing skills
- `components/EditMatrixModal.tsx`: Modal for editing matrix title/description

### Gemini Service (`services/geminiService.ts`)
Three main functions:
- `generateInterviewGuide`: Creates questions and criteria for a skill
- `evaluateFullSession`: Evaluates all answers, returns array of feedback
- `generateSessionSummaryReport`: Creates summary report (not currently used in UI)

All use `gemini-3-flash-preview` model with structured JSON output via responseSchema.

### Type System (`types.ts`)
- `Skill`: Represents a competency with category, weight, behaviors, questionCount
- `Category`: Enum of 5 assessment categories
- `InterviewSession`: Contains questions, answers, feedbacks, completion state
- `EvaluationFeedback`: Score, strengths, improvements, AI-origin detection
- `ViewState`: 'DASHBOARD' | 'HISTORY'

### Styling
- Utility-first CSS with Tailwind (configured in vite)
- Custom brand colors defined as CSS variables (brand-black, brand-forest, brand-aqua, brand-turquoise)
- Responsive design with mobile-first approach
- Heavy use of glassmorphism, shadows, and transitions

## Important Notes

### API Key Handling
The Vite config injects `GEMINI_API_KEY` from `.env.local` as `process.env.API_KEY` (note the inconsistency). Service uses `process.env.API_KEY`.

### Skills System
- Default skills are defined in `constants.ts`
- Users can add custom skills via AddSkillModal
- Each skill has a `questionCount` (number of questions to generate)
- Skills are stored in localStorage and persist across sessions

### AI Origin Detection
Evaluation includes `aiOriginScore` (0-100) and `aiOriginReason` to detect if answers were AI-generated. This is surfaced in the InterviewSimulator UI but not prominently featured.

### Data Persistence
All data is stored in browser localStorage. No backend. Sessions can be reviewed in History view and deleted individually.

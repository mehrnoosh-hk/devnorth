# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**DevNorth** is a technical assessment tool proof of concept that uses Generative AI to generate interview questions and evaluate responses for technical and leadership competencies. This repository is the react based front end of this tool. The app helps assess competencies across different categories and integrates with the backend service for competency data management alongside localStorage for session persistence.

## General Codebase Instructions

**Working Philosophy:**

1. **Ask Questions First** - If you need more information to fulfill a task effectively, ask clarifying questions before proceeding.

2. **Provide Honest Feedback** - Critically evaluate user requests and ideas. Speak up if you identify:
   - Flaws or potential issues in the proposed approach
   - Opportunities for improvement
   - Better alternatives or more efficient solutions
   - Trade-offs the user should be aware of

3. **POC Mindset** - This is a **proof of concept**. Avoid over-engineering:
   - Prioritize speed and simplicity over comprehensive solutions
   - Not all features need production-grade implementation
   - Focus on demonstrating core functionality
   - Perfect is the enemy of done

4. **Maintain Code Quality** - Despite being a POC, always adhere to software engineering principles:
   - Follow **SOLID principles**
   - Write clean, readable, and maintainable code
   - Ensure the codebase remains understandable and extensible

5. **Navigate Trade-offs** - When facing decisions between best practices and POC speed, **ask the user**:
   - "Should I implement the full best-practice approach or take a faster, simplified route for this POC?"
   - Present the trade-offs clearly (time/complexity vs. maintainability/scalability)
   - Let the user make informed decisions based on project priorities

6. **Plan Before Acting** - Always follow this workflow:
   - **Plan**: Design your approach and outline implementation steps
   - **Seek Approval**: Share your plan and ask for feedback or approval
   - **Implement Incrementally**: Execute the plan step-by-step
   - **Check-in Between Steps**: Request approval or feedback before proceeding to the next step
   - Iterate based on feedback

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

**Frontend Environment Variables** (`.env.local`):

- **`VITE_API_BASE_URL`**: Backend API URL (default: `http://localhost:8080/api/v1`)

See `.env.example` for a template.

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

### Use of client side components
- The use of client side components is limited to only the components that need to be interactive.

### State Management
- All state is managed via React hooks (useState, useEffect, useMemo)
- No external state management library

### Core Data Flow
1. User selects a competency from the competency matrix (Dashboard view)
2. `handleStartInterview` (App.tsx:101-123) calls backend.
3. backend generates interview questions and evaluation criteria based on competency and role title
4. User completes interview in `InterviewSimulator` component
5. `evaluateFullSession` sends all Q&A pairs to Backend for evaluation
6. Results include scores (1-5), feedback, and AI-origin detection (0-100)

### Component Structure
- `App.tsx`: Main orchestrator, handles routing between Dashboard and History views
- `components/Sidebar.tsx`: Collapsible navigation sidebar for view switching
- `components/SidebarNavItem.tsx`: Navigation item component for sidebar
- `components/MatrixCard.tsx`: Competency matrix card with category filtering
- `components/CompetencyRadar.tsx`: Radar chart visualization using Recharts, expandable to modal
- `components/SkillCard.tsx`: Individual competency cards on the dashboard
- `components/InterviewSimulator.tsx`: Full-screen modal for conducting interviews
- `components/AddSkillModal.tsx`: Modal for adding/editing competencies
- `components/Modal.tsx`: Reusable modal wrapper component
- `components/AIModal.tsx`: AI-specific modal component

### Type System (`types.ts`)
**Core Application Types:**
- `Competency`: Represents a competency with category, weight, keyBehaviors, questionCount, optional customPrompt
- `Category`: Enum of 5 assessment categories (Technical Mastery, Leadership & People, Product & Strategy, Execution & Delivery, Communication)
- `InterviewSession`: Contains competency, questions, answers, feedbacks, completion state, roleTitle
- `EvaluationFeedback`: Score (1-5), strengths, improvements, AI-origin detection (0-100)
- `ViewState`: 'DASHBOARD' | 'HISTORY'

**Database Types:**
- `EngineeringRoleCompetency`: Database model for role-specific competencies with fields: id, engineering_role_id, competency_id, competency_name, competency_description, skill_level, importance

### Styling
- Utility-first CSS with Tailwind (configured in vite)
- Custom brand colors defined as CSS variables (brand-black, brand-forest, brand-aqua, brand-turquoise)
- Responsive design with mobile-first approach
- Heavy use of glassmorphism, shadows, and transitions

## Important Notes

### Competencies System
- Default competencies are defined by backend service
- Users can add custom competencies via AddSkillModal component
- Each competency has a `questionCount` (number of questions to generate per interview)
- Competencies include `keyBehaviors` array and optional `customPrompt` for tailored interview generation


### AI Origin Detection
Evaluation includes `aiOriginScore` (0-100) and `aiOriginReason` to detect if answers were AI-generated. This service is handled but the backend service.

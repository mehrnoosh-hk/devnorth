# Architecture Decision Document (ADD)

This document tracks architectural decisions, technical debt, and migration paths for the DevNorth frontend.

## Table of Contents
- [Current Architecture](#current-architecture)
- [Known Limitations](#known-limitations)
- [Production Migration Path](#production-migration-path)
- [Decision Log](#decision-log)

---

## Current Architecture

### Overview
DevNorth frontend is built as a **proof of concept (POC)** with the following stack:
- **Framework**: React 18 + TypeScript + Vite
- **Authentication**: JWT tokens stored in localStorage
- **State Management**: React Context API (auth only) + local component state
- **Data Fetching**: Custom fetch-based API client
- **Styling**: Tailwind CSS
- **Backend Communication**: RESTful API

### Core Services

#### 1. API Client (`services/apiClient.ts`)
**Current Implementation:**
- Raw `fetch` API wrapper
- Manual JWT token injection via headers
- Basic error handling with 401 auto-logout
- Support for GET, POST, PUT, DELETE, PATCH

**Why This Approach:**
- ✅ Zero dependencies (no extra bundle size)
- ✅ Simple and straightforward for POC
- ✅ Easy to understand and debug
- ✅ Sufficient for basic CRUD operations

**Known Limitations:**
- ❌ No request cancellation (potential memory leaks)
- ❌ No automatic retry logic
- ❌ No request/response interceptor pattern
- ❌ No token refresh mechanism (expired tokens require re-login)
- ❌ No request timeout configuration
- ❌ No request deduplication or caching
- ❌ Manual error handling in each service
- ❌ No loading state management

#### 2. Authentication (`contexts/AuthContext.tsx`)
**Current Implementation:**
- React Context + Hook pattern (`useAuth()`)
- JWT stored in `localStorage`
- Token verification on app load
- Auto-logout on 401 responses

**Why This Approach:**
- ✅ Simple global auth state
- ✅ No prop drilling
- ✅ Works across page refreshes
- ✅ Standard React pattern

**Known Limitations:**
- ❌ localStorage is vulnerable to XSS attacks
- ❌ No automatic token refresh
- ❌ No sliding session expiration
- ❌ Token exposed to JavaScript (not httpOnly)
- ❌ No CSRF protection

#### 3. State Management
**Current Implementation:**
- Auth: React Context
- Component state: `useState` + `useEffect`
- No global state library (Redux, Zustand, etc.)

**Why This Approach:**
- ✅ Minimal complexity
- ✅ No learning curve
- ✅ Sufficient for POC scope

**Known Limitations:**
- ❌ No centralized cache for API responses
- ❌ Duplicate network requests across components
- ❌ Manual loading/error state management
- ❌ No optimistic updates
- ❌ Difficult to share data between components
- ❌ Props drilling for non-auth state

#### 4. Assessment Flow
**Current Implementation:**
- Question-by-question delivery from backend
- Backend maintains session state
- Frontend calls `startAssessment()` → `submitAnswer()` repeatedly

**Why This Approach:**
- ✅ Stateful backend prevents data loss on refresh
- ✅ Enables adaptive questioning
- ✅ Secure (questions not exposed upfront)
- ✅ Real-time progress tracking

**Known Limitations:**
- ❌ No offline support
- ❌ Network failures require session restart
- ❌ No draft/auto-save functionality

---

## Known Limitations

### Security
| Issue | Impact | POC Acceptable? | Production Fix |
|-------|--------|-----------------|----------------|
| JWT in localStorage | Vulnerable to XSS | ⚠️ Yes | Use httpOnly cookies |
| No CSRF protection | Vulnerable to CSRF | ⚠️ Yes | Implement CSRF tokens |
| No token refresh | Users logged out on expiry | ⚠️ Yes | Refresh token rotation |
| Exposed API endpoints | No rate limiting client-side | ⚠️ Yes | Backend handles this |

### Performance
| Issue | Impact | POC Acceptable? | Production Fix |
|-------|--------|-----------------|----------------|
| No request caching | Duplicate API calls | ✅ Yes | TanStack Query |
| No request deduplication | Wasted bandwidth | ✅ Yes | TanStack Query |
| No lazy loading | Large initial bundle | ✅ Yes | React.lazy + Suspense |
| No image optimization | Slow loads | ✅ Yes | Image CDN + lazy loading |

### Developer Experience
| Issue | Impact | POC Acceptable? | Production Fix |
|-------|--------|-----------------|----------------|
| Manual loading states | Boilerplate code | ⚠️ Yes | TanStack Query |
| ~~No request cancellation~~ | ~~Memory leaks on unmount~~ | ✅ **FIXED** | ~~AbortController + cleanup~~ |
| ~~Race conditions in async~~ | ~~React warnings~~ | ✅ **FIXED** | ~~isMounted flag~~ |
| No retry logic | Poor UX on flaky networks | ✅ Yes | Axios + retry config |
| Manual error handling | Inconsistent UX | ✅ Yes | Error boundaries + global handler |
| ~~Magic strings~~ | ~~Typos, hard to refactor~~ | ✅ **FIXED** | ~~Centralized constants~~ |

### User Experience
| Issue | Impact | POC Acceptable? | Production Fix |
|-------|--------|-----------------|----------------|
| No offline support | App breaks without internet | ✅ Yes | Service workers + cache |
| No optimistic updates | Slow-feeling interactions | ✅ Yes | TanStack Query mutations |
| Session expires abruptly | Poor UX | ⚠️ Yes | Silent token refresh |
| No loading skeletons | Janky UI transitions | ✅ Yes | Skeleton components |

---

## Production Migration Path

### Phase 1: Security Hardening (HIGH PRIORITY)
**Timeline:** Week 1-2 of production development

#### 1.1 Secure Token Storage
**Current:**
```typescript
localStorage.setItem('DevNorth_auth_token', token);
```

**Production:**
```typescript
// Backend sends httpOnly cookie
// Frontend doesn't store token at all
// Cookie automatically sent with requests
```

**Migration Steps:**
1. Update backend to send JWT in httpOnly cookie
2. Remove localStorage token management from frontend
3. Configure CORS to allow credentials
4. Update apiClient to use `credentials: 'include'`

**Code Changes:**
```typescript
// services/apiClient.ts
const response = await fetch(url, {
  method: 'GET',
  headers: this.buildHeaders(),
  credentials: 'include', // Send cookies
});
```

#### 1.2 CSRF Protection
**Migration Steps:**
1. Backend generates CSRF token on login
2. Frontend stores CSRF token in memory (not localStorage)
3. Include CSRF token in request headers

**Code Changes:**
```typescript
headers['X-CSRF-Token'] = getCsrfToken();
```

#### 1.3 Token Refresh
**Migration Steps:**
1. Backend issues refresh token (longer expiry)
2. Frontend detects access token expiry
3. Silently refresh access token using refresh token
4. Retry failed request with new token

**Code Changes:**
```typescript
// Add token refresh interceptor
if (response.status === 401) {
  const newToken = await refreshAccessToken();
  // Retry original request
}
```

---

### Phase 2: Data Fetching Library (MEDIUM PRIORITY)
**Timeline:** Week 2-3 of production development

#### 2.1 Install TanStack Query
```bash
npm install @tanstack/react-query
```

#### 2.2 Setup Query Client
```typescript
// main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

#### 2.3 Replace Service Calls with Hooks
**Before (current):**
```typescript
const [competencies, setCompetencies] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchData = async () => {
    try {
      const data = await getCompetencies();
      setCompetencies(data);
    } catch (error) {
      // handle error
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);
```

**After (production):**
```typescript
const { data: competencies, isLoading, error } = useQuery({
  queryKey: ['competencies'],
  queryFn: getCompetencies,
});
```

**Benefits:**
- Automatic caching and refetching
- Built-in loading/error states
- Request deduplication
- Optimistic updates
- Automatic retries

---

### Phase 3: Upgrade API Client (LOW-MEDIUM PRIORITY)
**Timeline:** Week 3-4 of production development

#### 3.1 Install Axios
```bash
npm install axios
```

#### 3.2 Replace apiClient.ts
```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  withCredentials: true, // Send cookies
});

// Request interceptor - inject CSRF token
apiClient.interceptors.request.use((config) => {
  const csrfToken = getCsrfToken();
  if (csrfToken) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

// Response interceptor - handle 401 with refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      try {
        await refreshToken();
        return apiClient(error.config); // Retry request
      } catch (refreshError) {
        // Logout user
        window.dispatchEvent(new Event('auth:logout'));
      }
    }
    throw error;
  }
);
```

**Benefits:**
- Cleaner interceptor pattern
- Automatic request cancellation
- Better TypeScript support
- Built-in timeout handling

---

### Phase 4: Advanced Features (OPTIONAL)
**Timeline:** Post-MVP

#### 4.1 Offline Support
- Install Workbox for service workers
- Cache API responses for offline access
- Queue mutations when offline

#### 4.2 Real-time Updates
- Implement WebSocket connection
- Live assessment progress
- Real-time admin analytics

#### 4.3 Performance Optimizations
- Code splitting with React.lazy
- Image optimization (next/image or similar)
- Bundle size analysis and tree-shaking
- Virtualized lists for large datasets

#### 4.4 Monitoring & Analytics
- Error tracking (Sentry, Rollbar)
- Performance monitoring (Web Vitals)
- User analytics (PostHog, Mixpanel)

---

## Code Review Fixes (2024-12-27)

### Issues Identified and Resolved

#### 1. Race Condition in AuthContext (FIXED)
**Issue:** Lines 34-60 had a race condition where async state updates could occur after component unmount.

**Impact:** React warnings and potential memory leaks.

**Fix Applied:**
```typescript
useEffect(() => {
  let isMounted = true; // Cleanup flag

  const initAuth = async () => {
    // ... async operations
    if (isMounted) setUser(response.user); // Check before state update
  };

  return () => {
    isMounted = false; // Prevent updates after unmount
  };
}, []);
```

**Status:** ✅ Fixed

---

#### 2. Magic Strings (FIXED)
**Issue:** Hardcoded strings like `'auth:logout'`, `'DevNorth_auth_token'` scattered across files.

**Impact:** Risk of typos, harder to refactor, not DRY.

**Fix Applied:**
Created `constants/storage.ts`:
```typescript
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'DevNorth_auth_token',
  USER: 'DevNorth_user',
  // ...
} as const;

export const CUSTOM_EVENTS = {
  AUTH_LOGOUT: 'auth:logout',
} as const;
```

All files now import and use these constants.

**Files Updated:**
- `services/apiClient.ts`
- `contexts/AuthContext.tsx`

**Status:** ✅ Fixed

---

#### 3. No Request Timeout (FIXED)
**Issue:** Fetch requests had no timeout, could hang indefinitely.

**Impact:** Poor UX on slow/failing networks, potential memory leaks.

**Fix Applied:**
```typescript
private async fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), this.timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw { message: `Request timeout after ${this.timeout}ms`, statusCode: 408 };
    }
    throw error;
  }
}
```

**Default Timeout:** 30 seconds (configurable)

**Status:** ✅ Fixed

---

#### 4. Duplicated Storage Keys (FIXED)
**Issue:** `'DevNorth_auth_token'` and `'DevNorth_user'` hardcoded in multiple places.

**Impact:** Violation of DRY principle, error-prone maintenance.

**Fix Applied:**
Centralized all storage keys in `constants/storage.ts`. All services now import `STORAGE_KEYS` instead of hardcoding values.

**Status:** ✅ Fixed

---

## Decision Log

### Decision 1: Use Custom Fetch Client (2024-12-27)
**Context:** Need HTTP client for backend communication

**Options Considered:**
1. Custom fetch wrapper (chosen)
2. Axios
3. TanStack Query

**Decision:** Custom fetch wrapper

**Rationale:**
- POC needs minimal dependencies
- Team familiar with fetch API
- Simple requirements (CRUD operations)
- Can migrate to Axios/React Query later

**Consequences:**
- ✅ Zero dependencies, smaller bundle
- ✅ Full control over implementation
- ❌ Missing advanced features (retry, interceptors, caching)
- ❌ More boilerplate code

**Review Date:** When converting to production

---

### Decision 2: JWT in localStorage (2024-12-27)
**Context:** Need to persist authentication across page refreshes

**Options Considered:**
1. localStorage (chosen)
2. httpOnly cookies
3. Memory only (no persistence)

**Decision:** localStorage

**Rationale:**
- Simplest implementation for POC
- No backend cookie configuration needed
- Standard POC approach

**Consequences:**
- ✅ Simple to implement
- ✅ Works across subdomains
- ❌ Vulnerable to XSS attacks
- ❌ Not recommended for production

**Review Date:** Before production deployment

---

### Decision 3: Question-by-Question Assessment Flow (2024-12-27)
**Context:** How to deliver interview questions to users

**Options Considered:**
1. All questions upfront
2. Question-by-question from backend (chosen)

**Decision:** Question-by-question from backend

**Rationale:**
- Backend maintains state (no data loss on refresh)
- Enables adaptive questioning
- More secure (questions not exposed)
- Better UX for progress tracking

**Consequences:**
- ✅ Stateful backend prevents data loss
- ✅ Can implement adaptive difficulty
- ✅ Better security
- ❌ More network requests
- ❌ Requires internet connection

**Review Date:** N/A (good for production)

---

### Decision 4: React Context for Auth Only (2024-12-27)
**Context:** Need global auth state management

**Options Considered:**
1. React Context (chosen)
2. Redux
3. Zustand
4. TanStack Query

**Decision:** React Context for auth, local state for everything else

**Rationale:**
- POC has limited global state needs
- Context API sufficient for auth
- Avoid library overhead

**Consequences:**
- ✅ Simple, no dependencies
- ✅ Standard React pattern
- ❌ Props drilling for non-auth state
- ❌ No caching or request deduplication

**Review Date:** When adding more global state needs

---

### Decision 5: Hybrid Persistence Model (2024-12-27)
**Context:** Need data persistence for both user-specific data and shared competency definitions

**Options Considered:**
1. localStorage only
2. Full backend API with database
3. Hybrid approach: localStorage + direct database access (chosen)

**Decision:** Hybrid persistence model

**Rationale:**
- localStorage for user-specific data (sessions, custom competencies, preferences)
- PostgreSQL (Neon) for shared competency definitions and role mappings
- Direct database access from frontend for POC simplicity
- No backend API required for basic functionality

**Consequences:**
- ✅ Fast prototyping without backend development
- ✅ Works offline for core features (localStorage)
- ✅ Centralized competency management via database
- ✅ No backend deployment/maintenance for POC
- ❌ Database credentials exposed in frontend
- ❌ No data validation layer
- ❌ Can't scale to multi-user scenarios
- ❌ Security risk with direct database access

**POC → Production Steps:**
- [ ] Build proper backend API to proxy database access
- [ ] Move database credentials to backend environment
- [ ] Add authentication and authorization
- [ ] Migrate localStorage sessions to database with user association
- [ ] Implement proper data validation and sanitization
- [ ] Add API rate limiting and request throttling
- [ ] Consider migrating to serverless functions (Vercel, Netlify) for API layer

**Review Date:** Before production deployment (CRITICAL - security issue)

---

### Decision 6: Gemini AI for Interview Generation (2024-12-27)
**Context:** Need AI to generate technical interview questions and evaluate responses

**Options Considered:**
1. Google Gemini API (chosen)
2. OpenAI GPT-4
3. Anthropic Claude
4. Open-source models (Llama, Mistral)

**Decision:** Google Gemini (`gemini-3-flash-preview` model)

**Rationale:**
- Fast response times with Flash model
- Structured JSON output via responseSchema
- Cost-effective for POC usage
- Good balance of quality and speed
- Familiar to team

**Consequences:**
- ✅ Reliable structured outputs
- ✅ Fast generation for POC testing
- ✅ Free tier suitable for development
- ✅ Supports function calling and schemas
- ❌ Vendor lock-in to Google ecosystem
- ❌ API key exposed in frontend (POC only)
- ❌ Limited to Gemini's capabilities and biases
- ❌ Requires internet connection

**POC → Production Steps:**
- [ ] Move Gemini API key to backend/serverless function
- [ ] Implement API key rotation strategy
- [ ] Add fallback to alternative AI provider (multi-model strategy)
- [ ] Implement response caching to reduce API calls
- [ ] Add rate limiting and cost monitoring
- [ ] Evaluate model performance and consider upgrading to Gemini Pro
- [ ] Add prompt versioning and A/B testing infrastructure
- [ ] Implement content moderation for user inputs

**Review Date:** Before production deployment

---

### Decision 7: View-Based Navigation (No Router) (2024-12-27)
**Context:** Need to navigate between Dashboard and History views in single-page app

**Options Considered:**
1. React Router
2. TanStack Router
3. Simple state-based view switching (chosen)

**Decision:** ViewState enum with conditional rendering

**Rationale:**
- POC has only 2 main views (Dashboard, History)
- No URL routing requirements
- Simpler than adding router dependency
- Sufficient for demo purposes

**Consequences:**
- ✅ Zero dependencies
- ✅ Simple to understand and maintain
- ✅ Fast implementation
- ❌ No deep linking support
- ❌ No browser back/forward navigation
- ❌ No URL-based view sharing
- ❌ State lost on page refresh (except localStorage data)
- ❌ Won't scale to more complex navigation

**POC → Production Steps:**
- [ ] Install React Router or TanStack Router
- [ ] Define route structure (`/`, `/history`, `/interview/:id`)
- [ ] Implement route guards for protected views
- [ ] Add URL state management for filters/search
- [ ] Enable deep linking for interview sessions
- [ ] Add breadcrumb navigation
- [ ] Implement proper 404 handling
- [ ] Add route-based code splitting

**Review Date:** When adding 3+ views or requiring shareable URLs

---

### Decision 8: npm-Based Tailwind CSS (2025-01-07)
**Context:** Need styling solution for React components with production builds

**Options Considered:**
1. Tailwind CDN
2. npm Tailwind CSS with PostCSS (chosen)
3. CSS-in-JS (styled-components, emotion)
4. Plain CSS modules

**Decision:** npm Tailwind CSS with custom PostCSS plugin

**Rationale:**
- Production-ready with tree-shaking and optimization
- Smaller bundle size vs CDN (only used utilities included)
- Custom CSS variables for design tokens
- Vite integration for fast builds
- Utility-first approach for rapid prototyping

**Consequences:**
- ✅ Optimized production builds (no unused CSS)
- ✅ Custom theme via CSS variables (index.css)
- ✅ Fast development with Vite HMR
- ✅ Consistent design system
- ✅ JIT mode for dynamic utilities
- ❌ Requires build step (can't use in plain HTML)
- ❌ Learning curve for Tailwind syntax
- ❌ Configuration complexity (tailwind.config.js, postcss.config.js)

**POC → Production Steps:**
- [x] Configure postcss.config.js with @tailwindcss/postcss
- [x] Set up CSS variables in index.css
- [x] Configure tailwind.config.js with theme extensions
- [ ] Add CSS purge safelist for dynamic classes
- [ ] Optimize for production builds (minification)
- [ ] Consider adding Tailwind UI components for consistency
- [ ] Set up design token documentation

**Review Date:** N/A (production-ready approach)

---

## Migration Checklist

### Before Going to Production

#### Security
- [ ] Move JWT to httpOnly cookies
- [ ] Implement CSRF protection
- [ ] Add token refresh mechanism
- [ ] Set up proper CORS configuration
- [ ] Enable HTTPS only
- [ ] Add rate limiting (backend + frontend feedback)
- [ ] Implement Content Security Policy (CSP)
- [ ] Add input sanitization

#### Performance
- [ ] Install and configure TanStack Query
- [ ] Add request caching strategy
- [ ] Implement code splitting
- [ ] Optimize images and assets
- [ ] Add loading skeletons
- [ ] Configure bundle size monitoring

#### User Experience
- [ ] Add error boundaries
- [ ] Implement global error handler
- [ ] Add toast notifications for feedback
- [ ] Implement optimistic updates
- [ ] Add loading states for all async operations
- [ ] Test on slow networks (throttle testing)

#### Developer Experience
- [ ] Replace fetch with Axios
- [ ] Add request/response interceptors
- [ ] Implement automatic retry logic
- [ ] Add AbortController for cleanup
- [ ] Set up error tracking (Sentry)
- [ ] Add E2E tests (Playwright/Cypress)

#### Infrastructure
- [ ] Set up CI/CD pipeline
- [ ] Configure environment-specific builds
- [ ] Add monitoring and logging
- [ ] Set up performance monitoring
- [ ] Configure CDN for static assets

---

## References

### Libraries to Consider for Production
- **TanStack Query**: https://tanstack.com/query/latest
- **Axios**: https://axios-http.com/
- **Zustand** (if more global state needed): https://github.com/pmndrs/zustand
- **Sentry** (error tracking): https://sentry.io/
- **React Hook Form**: https://react-hook-form.com/

### Security Resources
- **OWASP JWT Security**: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html
- **XSS Prevention**: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- **CSRF Prevention**: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html

### Performance Resources
- **Web Vitals**: https://web.dev/vitals/
- **React Performance**: https://react.dev/learn/render-and-commit

## Template for New ADD Entry

```markdown
### N. [Title]

**Context**: [What is driving this decision or approach?]

**Decision**: [What are we doing?]

**Consequences**:
- **Positive**: [Good outcomes]
- **Negative**: [Costs / drawbacks]
- **Trade-off**: [Why is this acceptable?]

**POC → Production Steps**:
- [Action item 1: What needs to be hardened/improved]
- [Action item 2: What technical debt needs addressing]
- [Action item 3: What additional features/safeguards are needed]
- [Action item N: Security, performance, or reliability considerations]
```
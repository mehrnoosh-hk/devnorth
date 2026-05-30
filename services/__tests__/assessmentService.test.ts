import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../config/env', () => ({
  env: { VITE_API_BASE_URL: 'http://localhost:8080/api/v1' },
}));

const store: Record<string, string> = {};
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: vi.fn((k: string) => store[k] ?? null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
    length: 0,
    key: vi.fn(),
  },
  writable: true,
});
Object.defineProperty(globalThis, 'window', {
  value: { dispatchEvent: vi.fn(), localStorage: globalThis.localStorage },
  writable: true,
});

describe('AssessmentService', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('startAssessment sends competencyId and roleTitle', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedBody: any;
    let capturedUrl: string;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedBody = JSON.parse(config.data);
      capturedUrl = config.url;
      return {
        data: {
          sessionId: 'sess-1',
          question: 'Describe microservices architecture',
          questionNumber: 1,
          totalQuestions: 3,
          hasMore: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { startAssessment } = await import('../assessmentService');
    const result = await startAssessment({
      competencyId: 'comp-1',
      roleTitle: 'Senior Engineer',
    });

    expect(capturedUrl!).toBe('/assessments/start');
    expect(capturedBody.competencyId).toBe('comp-1');
    expect(capturedBody.roleTitle).toBe('Senior Engineer');
    expect(result.sessionId).toBe('sess-1');
    expect(result.hasMore).toBe(true);
    expect(result.questionNumber).toBe(1);
  });

  it('submitAnswer returns next question when hasMore is true', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedUrl: string;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedUrl = config.url;
      return {
        data: {
          question: 'How do you handle distributed transactions?',
          questionNumber: 2,
          totalQuestions: 3,
          hasMore: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { submitAnswer } = await import('../assessmentService');
    const result = await submitAnswer('sess-1', { answer: 'I would use an event-driven approach...' });

    expect(capturedUrl!).toBe('/assessments/sess-1/answer');
    expect(result.hasMore).toBe(true);
    expect(result.question).toBe('How do you handle distributed transactions?');
  });

  it('submitAnswer returns feedback when assessment is complete', async () => {
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: {
        totalQuestions: 3,
        hasMore: false,
        feedback: [
          {
            score: 4,
            strengths: 'Great depth',
            improvements: 'More examples needed',
            aiOriginScore: 15,
            aiOriginReason: 'Authentic response patterns',
          },
        ],
        summary: 'Overall strong performance',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { submitAnswer } = await import('../assessmentService');
    const result = await submitAnswer('sess-1', { answer: 'Final answer...' });

    expect(result.hasMore).toBe(false);
    expect(result.feedback).toHaveLength(1);
    expect(result.feedback![0].score).toBe(4);
    expect(result.feedback![0].aiOriginScore).toBe(15);
    expect(result.summary).toBe('Overall strong performance');
  });

  it('getAssessmentStatus returns current state', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedUrl: string;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedUrl = config.url;
      return {
        data: { currentQuestionNumber: 2, totalQuestions: 3, isComplete: false },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { getAssessmentStatus } = await import('../assessmentService');
    const result = await getAssessmentStatus('sess-1');

    expect(capturedUrl!).toBe('/assessments/sess-1/status');
    expect(result.currentQuestionNumber).toBe(2);
    expect(result.isComplete).toBe(false);
  });

  it('getAssessmentHistory passes optional userId as query param', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedParams: any;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedParams = config.params;
      return {
        data: { sessions: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { getAssessmentHistory } = await import('../assessmentService');
    await getAssessmentHistory('user-99');
    expect(capturedParams).toEqual({ userId: 'user-99' });
  });

  it('getAssessmentHistory omits userId when not provided', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedParams: any;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedParams = config.params;
      return {
        data: { sessions: [] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { getAssessmentHistory } = await import('../assessmentService');
    await getAssessmentHistory();
    expect(capturedParams).toBeUndefined();
  });

  it('getAssessmentById returns a single session', async () => {
    const { apiClient } = await import('../apiClient');
    const mockSession = {
      id: 'sess-1',
      competency: { id: 'c1', name: 'Test', category: 'Technical Mastery', description: 'd' },
      roleTitle: 'SE',
      questions: ['Q1'],
      criteria: ['C1'],
      currentIndex: 0,
      answers: ['A1'],
      feedbacks: [null],
      isComplete: true,
    };
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { session: mockSession },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getAssessmentById } = await import('../assessmentService');
    const result = await getAssessmentById('sess-1');
    expect(result.id).toBe('sess-1');
    expect(result.isComplete).toBe(true);
  });

  it('deleteAssessment calls correct endpoint', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedUrl: string;
    let capturedMethod: string;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedUrl = config.url;
      capturedMethod = config.method;
      return {
        data: { success: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { deleteAssessment } = await import('../assessmentService');
    await deleteAssessment('sess-1');
    expect(capturedUrl!).toBe('/assessments/sess-1');
    expect(capturedMethod!).toBe('delete');
  });
});

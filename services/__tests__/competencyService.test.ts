import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Competency, Category } from '../../types';

vi.mock('../../config/env', () => ({
  env: { VITE_API_BASE_URL: 'http://localhost:8080/api/v1' },
}));

// Stub localStorage + window for apiClient module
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

describe('CompetencyService', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  const mockCompetency: Competency = {
    id: 'comp-1',
    name: 'System Design',
    category: 'System Design and Architecture' as Category,
    description: 'Design scalable systems',
    weight: 0.8,
    keyBehaviors: ['Trade-off analysis', 'Scalability thinking'],
    questionCount: 3,
  };

  it('getCompetencies returns array of competencies', async () => {
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { competencies: [mockCompetency] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getCompetencies } = await import('../competencyService');
    const result = await getCompetencies();
    expect(result).toEqual([mockCompetency]);
    expect(result[0].category).toBe('System Design and Architecture');
  });

  it('getCompetencies handles empty list', async () => {
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { competencies: [] },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getCompetencies } = await import('../competencyService');
    const result = await getCompetencies();
    expect(result).toEqual([]);
  });

  it('getCompetencyById returns a single competency', async () => {
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { competency: mockCompetency },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getCompetencyById } = await import('../competencyService');
    const result = await getCompetencyById('comp-1', 'user-1');
    expect(result.id).toBe('comp-1');
    expect(result.name).toBe('System Design');
  });

  it('createCompetency sends data and returns created competency', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedBody: any;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedBody = JSON.parse(config.data);
      return {
        data: { competency: { ...mockCompetency, id: 'comp-new' } },
        status: 201,
        statusText: 'Created',
        headers: {},
        config,
      };
    };

    const { createCompetency } = await import('../competencyService');
    const result = await createCompetency({
      name: 'System Design',
      description: 'Design scalable systems',
      category: 'System Design and Architecture' as Category,
      weight: 0.8,
      keyBehaviors: ['Trade-off analysis'],
      questionCount: 3,
    });
    expect(result.id).toBe('comp-new');
    expect(capturedBody.name).toBe('System Design');
    expect(capturedBody.weight).toBe(0.8);
  });

  it('updateCompetency sends partial data', async () => {
    const { apiClient } = await import('../apiClient');
    let capturedBody: any;
    let capturedUrl: string;
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
      capturedBody = JSON.parse(config.data);
      capturedUrl = config.url;
      return {
        data: { competency: { ...mockCompetency, name: 'Updated Name' } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    const { updateCompetency } = await import('../competencyService');
    const result = await updateCompetency('comp-1', { name: 'Updated Name' });
    expect(result.name).toBe('Updated Name');
    expect(capturedBody).toEqual({ name: 'Updated Name' });
    expect(capturedUrl).toBe('/competencies/comp-1');
  });

  it('deleteCompetency calls correct endpoint', async () => {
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

    const { deleteCompetency } = await import('../competencyService');
    await deleteCompetency('comp-1');
    expect(capturedUrl!).toBe('/competencies/comp-1');
    expect(capturedMethod!).toBe('delete');
  });

  it('propagates API errors from the client', async () => {
    const { AxiosError } = await import('axios');
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async () => {
      const error = new AxiosError(
        'Server Error',
        '500',
        undefined,
        {},
        {
          status: 500,
          statusText: 'Internal Server Error',
          data: { message: 'Failed to fetch competencies' },
          headers: {},
          config: {} as any,
        },
      );
      throw error;
    };

    const { getCompetencies } = await import('../competencyService');
    await expect(getCompetencies()).rejects.toMatchObject({
      message: 'Failed to fetch competencies',
      statusCode: 500,
    });
  });
});

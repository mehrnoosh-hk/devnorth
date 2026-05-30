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

describe('AdminService', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('getAnalyticsOverview returns analytics data with correct types', async () => {
    const { apiClient } = await import('../apiClient');
    const mockAnalytics = {
      totalUsers: 50,
      totalAssessments: 200,
      averageScore: 3.7,
      completionRate: 0.85,
      assessmentsByCategory: [
        { category: 'Technical Mastery', count: 80 },
        { category: 'System Design and Architecture', count: 45 },
      ],
    };
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: mockAnalytics,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getAnalyticsOverview } = await import('../adminService');
    const result = await getAnalyticsOverview();
    expect(result.totalUsers).toBe(50);
    expect(result.averageScore).toBe(3.7);
    expect(result.completionRate).toBe(0.85);
    expect(result.assessmentsByCategory).toHaveLength(2);
  });

  it('getUserAnalytics returns array of user analytics', async () => {
    const { apiClient } = await import('../apiClient');
    const mockUsers = [
      { id: 'u1', name: 'Alice', email: 'a@b.com', assessmentCount: 10, averageScore: 4.2, lastAssessment: '2025-01-15' },
      { id: 'u2', name: 'Bob', email: 'b@b.com', assessmentCount: 5, averageScore: 3.1, lastAssessment: null },
    ];
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { users: mockUsers },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getUserAnalytics } = await import('../adminService');
    const result = await getUserAnalytics();
    expect(result).toHaveLength(2);
    expect(result[0].averageScore).toBe(4.2);
    expect(result[1].lastAssessment).toBeNull();
  });

  it('getOrganizationUsers returns array of User objects', async () => {
    const { apiClient } = await import('../apiClient');
    const mockUsers = [
      { id: 'u1', email: 'admin@co.com', firstName: 'Admin', lastName: 'User', role: 'ADMIN', organizationId: 'org-1' },
      { id: 'u2', email: 'user@co.com', role: 'USER', organizationId: 'org-1' },
    ];
    (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
      data: { users: mockUsers },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    const { getOrganizationUsers } = await import('../adminService');
    const result = await getOrganizationUsers();
    expect(result).toHaveLength(2);
    expect(result[0].role).toBe('ADMIN');
    expect(result[1].email).toBe('user@co.com');
  });

  it('admin endpoints propagate 403 errors', async () => {
    const { AxiosError } = await import('axios');
    const { apiClient } = await import('../apiClient');
    (apiClient as any).axiosInstance.defaults.adapter = async () => {
      const error = new AxiosError(
        'Forbidden',
        '403',
        undefined,
        {},
        {
          status: 403,
          statusText: 'Forbidden',
          data: { message: 'Admin access required' },
          headers: {},
          config: {} as any,
        },
      );
      throw error;
    };

    const { getAnalyticsOverview } = await import('../adminService');
    await expect(getAnalyticsOverview()).rejects.toMatchObject({
      message: 'Admin access required',
      statusCode: 403,
    });
  });
});

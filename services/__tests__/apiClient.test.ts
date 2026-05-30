import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AxiosError } from 'axios';
import { STORAGE_KEYS, CUSTOM_EVENTS } from '../../constants/storage';

vi.mock('../../config/env', () => ({
  env: { VITE_API_BASE_URL: 'http://localhost:8080/api/v1' },
}));

// Dynamic import so the mock is active before the module evaluates
const loadApiClient = async () => {
  const mod = await import('../apiClient');
  return mod;
};

// ---------- localStorage stub ----------
const store: Record<string, string> = {};
const localStorageMock = {
  getItem: vi.fn((key: string) => store[key] ?? null),
  setItem: vi.fn((key: string, val: string) => { store[key] = val; }),
  removeItem: vi.fn((key: string) => { delete store[key]; }),
  clear: vi.fn(() => { Object.keys(store).forEach((k) => delete store[k]); }),
  get length() { return Object.keys(store).length; },
  key: vi.fn((_i: number) => null),
};
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

// ---------- window.dispatchEvent stub ----------
const dispatchSpy = vi.fn();
Object.defineProperty(globalThis, 'window', {
  value: { dispatchEvent: dispatchSpy, localStorage: localStorageMock },
  writable: true,
});

// ============================================================
// Tests
// ============================================================
describe('ApiClient', () => {
  beforeEach(async () => {
    vi.resetModules();
    localStorageMock.clear();
    dispatchSpy.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ------------------------------------------------------------------
  // 1. Request interceptor — JWT injection
  // ------------------------------------------------------------------
  describe('Request interceptor — JWT token injection', () => {
    it('should NOT add Authorization header when token is absent', async () => {
      const { apiClient } = await loadApiClient();

      // Patch adapter to capture the config
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.get('/test');
      expect(capturedConfig.headers.Authorization).toBeUndefined();
    });

    it('should add Authorization header when token is present', async () => {
      store[STORAGE_KEYS.AUTH_TOKEN] = 'my-bearer-token';
      const { apiClient } = await loadApiClient();

      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.get('/test');
      expect(capturedConfig.headers.Authorization).toBe('Bearer my-bearer-token');
    });
  });

  // ------------------------------------------------------------------
  // 2. Request interceptor — X-User-ID header
  // ------------------------------------------------------------------
  describe('Request interceptor — X-User-ID header', () => {
    it('should inject X-User-ID from stored user data', async () => {
      store[STORAGE_KEYS.USER] = JSON.stringify({ id: 'user-42', email: 'a@b.com' });
      const { apiClient } = await loadApiClient();

      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.get('/test');
      expect(capturedConfig.headers['X-User-ID']).toBe('user-42');
    });

    it('should NOT inject X-User-ID when user data is missing', async () => {
      const { apiClient } = await loadApiClient();

      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.get('/test');
      expect(capturedConfig.headers['X-User-ID']).toBeUndefined();
    });

    it('should handle malformed user JSON gracefully', async () => {
      store[STORAGE_KEYS.USER] = '{not-valid-json';
      const { apiClient } = await loadApiClient();

      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      // Should NOT throw
      await apiClient.get('/test');
      expect(capturedConfig.headers['X-User-ID']).toBeUndefined();
    });
  });

  // ------------------------------------------------------------------
  // 3. Response interceptor — error handling
  // ------------------------------------------------------------------
  describe('Response interceptor — error handling', () => {
    it('should handle 401 by clearing auth and dispatching logout event', async () => {
      store[STORAGE_KEYS.AUTH_TOKEN] = 'expired-token';
      store[STORAGE_KEYS.USER] = JSON.stringify({ id: '1' });
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Unauthorized',
          '401',
          undefined,
          {},
          {
            status: 401,
            statusText: 'Unauthorized',
            data: { message: 'Token expired' },
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      await expect(apiClient.get('/protected')).rejects.toMatchObject({
        message: 'Token expired',
        statusCode: 401,
      });

      expect(localStorageMock.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.AUTH_TOKEN);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(STORAGE_KEYS.USER);
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
      const event = dispatchSpy.mock.calls[0][0];
      expect(event.type).toBe(CUSTOM_EVENTS.AUTH_LOGOUT);
    });

    it('should handle 500 server errors with message from response', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Server Error',
          '500',
          undefined,
          {},
          {
            status: 500,
            statusText: 'Internal Server Error',
            data: { message: 'Database connection failed', errors: { db: ['timeout'] } },
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      await expect(apiClient.get('/data')).rejects.toMatchObject({
        message: 'Database connection failed',
        statusCode: 500,
        errors: { db: ['timeout'] },
      });
    });

    it('should default error message when response has no message field', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Bad Request',
          '400',
          undefined,
          {},
          {
            status: 400,
            statusText: 'Bad Request',
            data: {},
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      await expect(apiClient.get('/data')).rejects.toMatchObject({
        message: 'Request failed',
        statusCode: 400,
      });
    });

    it('should handle timeout errors (ECONNABORTED)', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError('timeout of 30000ms exceeded', 'ECONNABORTED');
        error.request = {}; // has request but no response
        throw error;
      };

      await expect(apiClient.get('/slow')).rejects.toMatchObject({
        message: expect.stringContaining('Request timeout'),
        statusCode: 408,
      });
    });

    it('should handle network errors (no response, no ECONNABORTED)', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError('Network Error', 'ERR_NETWORK');
        error.request = {}; // request sent but no response
        throw error;
      };

      await expect(apiClient.get('/unreachable')).rejects.toMatchObject({
        message: 'Network error - please check your connection',
      });
    });

    it('should handle 403 Forbidden without triggering logout', async () => {
      store[STORAGE_KEYS.AUTH_TOKEN] = 'valid-token';
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Forbidden',
          '403',
          undefined,
          {},
          {
            status: 403,
            statusText: 'Forbidden',
            data: { message: 'Insufficient permissions' },
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      await expect(apiClient.get('/admin')).rejects.toMatchObject({
        message: 'Insufficient permissions',
        statusCode: 403,
      });

      // 403 should NOT trigger logout
      expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should handle 404 Not Found', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Not Found',
          '404',
          undefined,
          {},
          {
            status: 404,
            statusText: 'Not Found',
            data: { message: 'Resource not found' },
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      await expect(apiClient.get('/missing')).rejects.toMatchObject({
        message: 'Resource not found',
        statusCode: 404,
      });
    });

    it('should handle 422 Unprocessable Entity with field-level errors', async () => {
      const { apiClient } = await loadApiClient();

      (apiClient as any).axiosInstance.defaults.adapter = async () => {
        const error = new AxiosError(
          'Unprocessable Entity',
          '422',
          undefined,
          {},
          {
            status: 422,
            statusText: 'Unprocessable Entity',
            data: {
              message: 'Validation failed',
              errors: {
                email: ['must be a valid email'],
                password: ['must be at least 8 characters', 'must contain a number'],
              },
            },
            headers: {},
            config: {} as any,
          },
        );
        throw error;
      };

      const err: any = await apiClient.get('/register').catch((e) => e);
      expect(err.statusCode).toBe(422);
      expect(err.message).toBe('Validation failed');
      expect(err.errors).toEqual({
        email: ['must be a valid email'],
        password: ['must be at least 8 characters', 'must contain a number'],
      });
    });
  });

  // ------------------------------------------------------------------
  // 4. HTTP methods
  // ------------------------------------------------------------------
  describe('HTTP methods', () => {
    it('GET — returns response data', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: { items: [1, 2, 3] },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<{ items: number[] }>('/items');
      expect(result).toEqual({ items: [1, 2, 3] });
    });

    it('GET — passes query parameters', async () => {
      const { apiClient } = await loadApiClient();
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: {}, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.get('/search', { q: 'test', page: '1' });
      expect(capturedConfig.params).toEqual({ q: 'test', page: '1' });
    });

    it('POST — sends request body', async () => {
      const { apiClient } = await loadApiClient();
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: { id: 'new-123' }, status: 201, statusText: 'Created', headers: {}, config };
      };

      const result = await apiClient.post<{ id: string }>('/items', { name: 'Test' });
      expect(result).toEqual({ id: 'new-123' });
      expect(JSON.parse(capturedConfig.data)).toEqual({ name: 'Test' });
    });

    it('PUT — sends updated data', async () => {
      const { apiClient } = await loadApiClient();
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: { updated: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      const result = await apiClient.put<{ updated: boolean }>('/items/1', { name: 'Updated' });
      expect(result).toEqual({ updated: true });
      expect(JSON.parse(capturedConfig.data)).toEqual({ name: 'Updated' });
    });

    it('DELETE — calls correct endpoint', async () => {
      const { apiClient } = await loadApiClient();
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: { deleted: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      const result = await apiClient.delete<{ deleted: boolean }>('/items/1');
      expect(result).toEqual({ deleted: true });
      expect(capturedConfig.method).toBe('delete');
    });

    it('PATCH — sends partial update', async () => {
      const { apiClient } = await loadApiClient();
      let capturedConfig: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedConfig = config;
        return { data: { patched: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      const result = await apiClient.patch<{ patched: boolean }>('/items/1', { status: 'active' });
      expect(result).toEqual({ patched: true });
      expect(JSON.parse(capturedConfig.data)).toEqual({ status: 'active' });
    });
  });

  // ------------------------------------------------------------------
  // 5. Different data types in responses
  // ------------------------------------------------------------------
  describe('Different data types', () => {
    it('handles string response data', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: 'plain-text-response',
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<string>('/text');
      expect(result).toBe('plain-text-response');
    });

    it('handles numeric response data', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: 42,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<number>('/count');
      expect(result).toBe(42);
    });

    it('handles boolean response data', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: true,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<boolean>('/flag');
      expect(result).toBe(true);
    });

    it('handles null response data', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: null,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<null>('/nothing');
      expect(result).toBeNull();
    });

    it('handles array response data', async () => {
      const { apiClient } = await loadApiClient();
      const arr = [
        { id: '1', name: 'Alice' },
        { id: '2', name: 'Bob' },
      ];
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: arr,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<typeof arr>('/users');
      expect(result).toEqual(arr);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
    });

    it('handles deeply nested object response', async () => {
      const { apiClient } = await loadApiClient();
      const nested = {
        user: {
          profile: {
            settings: {
              theme: 'dark',
              notifications: { email: true, push: false },
            },
          },
        },
      };
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: nested,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<typeof nested>('/settings');
      expect(result.user.profile.settings.theme).toBe('dark');
      expect(result.user.profile.settings.notifications.email).toBe(true);
    });

    it('handles empty object response', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<Record<string, never>>('/empty');
      expect(result).toEqual({});
    });

    it('handles empty array response', async () => {
      const { apiClient } = await loadApiClient();
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: [],
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<unknown[]>('/empty-list');
      expect(result).toEqual([]);
    });

    it('handles response with mixed types (Competency-like object)', async () => {
      const { apiClient } = await loadApiClient();
      const competency = {
        id: 'comp-1',
        name: 'System Design',
        category: 'System Design and Architecture',
        description: 'Ability to design scalable systems',
        weight: 0.8,
        keyBehaviors: ['Identifies trade-offs', 'Considers scalability'],
        questionCount: 3,
        prompt: null,
      };
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => ({
        data: { competency },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });

      const result = await apiClient.get<{ competency: typeof competency }>('/competencies/comp-1');
      expect(result.competency.id).toBe('comp-1');
      expect(result.competency.weight).toBe(0.8);
      expect(result.competency.keyBehaviors).toHaveLength(2);
      expect(result.competency.prompt).toBeNull();
    });
  });

  // ------------------------------------------------------------------
  // 6. POST with different data types in request body
  // ------------------------------------------------------------------
  describe('POST with different request body types', () => {
    it('sends nested object as body', async () => {
      const { apiClient } = await loadApiClient();
      let capturedBody: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedBody = JSON.parse(config.data);
        return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.post('/data', {
        user: { name: 'Alice', roles: ['admin', 'user'] },
        metadata: { version: 2 },
      });
      expect(capturedBody.user.name).toBe('Alice');
      expect(capturedBody.user.roles).toEqual(['admin', 'user']);
    });

    it('sends array as body', async () => {
      const { apiClient } = await loadApiClient();
      let capturedBody: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedBody = JSON.parse(config.data);
        return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.post('/batch', [{ id: 1 }, { id: 2 }]);
      expect(Array.isArray(capturedBody)).toBe(true);
      expect(capturedBody).toHaveLength(2);
    });

    it('sends empty body (undefined)', async () => {
      const { apiClient } = await loadApiClient();
      let capturedData: any;
      (apiClient as any).axiosInstance.defaults.adapter = async (config: any) => {
        capturedData = config.data;
        return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config };
      };

      await apiClient.post('/trigger');
      expect(capturedData).toBeUndefined();
    });
  });

  // ------------------------------------------------------------------
  // 7. Constructor configuration
  // ------------------------------------------------------------------
  describe('Constructor configuration', () => {
    it('uses default base URL from env config', async () => {
      const { apiClient } = await loadApiClient();
      const baseURL = (apiClient as any).axiosInstance.defaults.baseURL;
      expect(baseURL).toBe('http://localhost:8080/api/v1');
    });

    it('sets default timeout to 30000ms', async () => {
      const { apiClient } = await loadApiClient();
      const timeout = (apiClient as any).axiosInstance.defaults.timeout;
      expect(timeout).toBe(30000);
    });

    it('sets Content-Type to application/json', async () => {
      const { apiClient } = await loadApiClient();
      const contentType = (apiClient as any).axiosInstance.defaults.headers['Content-Type'];
      expect(contentType).toBe('application/json');
    });
  });
});

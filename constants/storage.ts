/**
 * Storage Constants
 *
 * Centralized localStorage keys to prevent typos and ensure consistency.
 */

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'DevNorth_auth_token',
  USER: 'DevNorth_user',
  HISTORY: 'DevNorth_history',
  COMPETENCIES: 'DevNorth_competencies',
  MATRIX_CONFIG: 'DevNorth_matrix_config',
} as const;

/**
 * Custom Event Names
 */
export const CUSTOM_EVENTS = {
  AUTH_LOGOUT: 'auth:logout',
} as const;

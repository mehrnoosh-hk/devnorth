import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  // Ignore patterns
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'build/**',
      '*.config.js',
      '*.config.ts',
      'shade.js',
    ],
  },

  // Base JavaScript recommended rules
  js.configs.recommended,

  // TypeScript and React configuration
  {
    files: ['**/*.{ts,tsx,js,jsx}'],

    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.node,
      },
    },

    plugins: {
      '@typescript-eslint': tseslint.plugin,
      'react': react,
      'react-hooks': reactHooks,
    },

    rules: {
      // ===== CRITICAL RULES (Would have caught your bug!) =====
      'no-undef': 'error', // Catches undefined variables like 'email'
      'no-unused-vars': 'off', // Turn off base rule (use TS version)
      '@typescript-eslint/no-unused-vars': ['warn', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],

      // ===== TYPESCRIPT RULES =====
      '@typescript-eslint/no-explicit-any': 'warn', // Warn on 'any' types
      '@typescript-eslint/no-var-requires': 'off', // Allow require() in config files

      // ===== REACT RULES =====
      'react/react-in-jsx-scope': 'off', // Not needed in React 17+
      'react/prop-types': 'off', // Not needed with TypeScript
      'react/jsx-uses-react': 'off', // Not needed in React 17+
      'react/jsx-uses-vars': 'error', // Prevent variables used in JSX from being marked as unused

      // ===== REACT HOOKS RULES =====
      'react-hooks/rules-of-hooks': 'error', // Enforce hooks rules
      'react-hooks/exhaustive-deps': 'warn', // Check effect dependencies

      // ===== CODE QUALITY RULES =====
      'no-console': ['warn', { allow: ['warn', 'error'] }], // Warn on console.log
      'prefer-const': 'error', // Prefer const over let when possible
      'no-var': 'error', // Disallow var, use let/const
      'eqeqeq': ['error', 'always'], // Require === instead of ==
      'no-debugger': 'warn', // Warn on debugger statements
      'no-duplicate-imports': 'error', // Disallow duplicate imports
    },

    settings: {
      react: {
        version: 'detect', // Auto-detect React version
      },
    },
  },
];

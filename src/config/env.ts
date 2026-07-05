const env = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080',
  API_TIMEOUT: Number(import.meta.env.VITE_API_TIMEOUT ?? 30000),
  AUTH_SERVICE_URL: import.meta.env.VITE_AUTH_SERVICE_URL ?? 'http://localhost:8081',
  ENABLE_MOCK_API: import.meta.env.VITE_ENABLE_MOCK_API === 'true',
  ENABLE_AI_FEATURES: import.meta.env.VITE_ENABLE_AI_FEATURES === 'true',
  APP_NAME: import.meta.env.VITE_APP_NAME ?? 'AI Claims Processing Platform',
  APP_VERSION: import.meta.env.VITE_APP_VERSION ?? '1.0.0',
} as const;

export default env;

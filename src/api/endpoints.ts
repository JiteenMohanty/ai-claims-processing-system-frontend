const API_V1 = '/api/v1';

export const ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: `${API_V1}/auth/login`,
    REGISTER: `${API_V1}/auth/register`,
    LOGOUT: `${API_V1}/auth/logout`,
    REFRESH: `${API_V1}/auth/refresh`,
    PROFILE: `${API_V1}/auth/profile`,
  },

  // Claims
  CLAIMS: {
    BASE: `${API_V1}/claims`,
    DETAIL: (id: string) => `${API_V1}/claims/${id}`,
    APPROVE: (id: string) => `${API_V1}/claims/${id}/approve`,
    REJECT: (id: string) => `${API_V1}/claims/${id}/reject`,
    STATUS_HISTORY: (id: string) => `${API_V1}/claims/${id}/history`,
  },

  // Documents
  DOCUMENTS: {
    UPLOAD: (claimId: string) => `${API_V1}/documents/upload/${claimId}`,
    LIST_BY_CLAIM: (claimId: string) => `${API_V1}/documents/claim/${claimId}`,
    DOWNLOAD: (documentId: number) => `${API_V1}/documents/${documentId}/download`,
    DELETE: (documentId: number) => `${API_V1}/documents/${documentId}`,
  },

  // AI Analysis
  AI_ANALYSIS: {
    GET_BY_CLAIM: (claimId: string) => `${API_V1}/ai-analysis/${claimId}`,
  },

  // Notifications (future)
  NOTIFICATIONS: {
    BASE: `${API_V1}/notifications`,
    MARK_READ: (id: string) => `${API_V1}/notifications/${id}/read`,
    MARK_ALL_READ: `${API_V1}/notifications/read-all`,
  },
} as const;

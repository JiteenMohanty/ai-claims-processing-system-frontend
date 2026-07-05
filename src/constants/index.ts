import type { ClaimStatus, ClaimType, UserRole, SelectOption } from '../types';

export const ACCESS_TOKEN_KEY = 'ai_claims_access_token';
export const REFRESH_TOKEN_KEY = 'ai_claims_refresh_token';
export const USER_KEY = 'ai_claims_user';

export const ROUTES = {
  ROOT: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  CLAIMS: '/claims',
  CLAIM_DETAIL: '/claims/:id',
  CLAIM_CREATE: '/claims/new',
  DOCUMENTS: '/documents',
  DOCUMENT_UPLOAD: '/documents/upload',
  AI_PROCESSING: '/ai-processing',
  NOTIFICATIONS: '/notifications',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  ADMIN: '/admin',
} as const;

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  AI_REVIEW_IN_PROGRESS: 'AI Review In Progress',
  AI_REVIEW_COMPLETED: 'AI Review Completed',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
};

export const CLAIM_TYPE_LABELS: Record<ClaimType, string> = {
  HEALTH: 'Health',
  VEHICLE: 'Vehicle',
  PROPERTY: 'Property',
  LIFE: 'Life',
  TRAVEL: 'Travel',
  BUSINESS: 'Business',
};

export const CLAIM_TYPE_OPTIONS: SelectOption<ClaimType>[] = [
  { label: 'Health', value: 'HEALTH' },
  { label: 'Vehicle', value: 'VEHICLE' },
  { label: 'Property', value: 'PROPERTY' },
  { label: 'Life', value: 'LIFE' },
  { label: 'Travel', value: 'TRAVEL' },
  { label: 'Business', value: 'BUSINESS' },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Administrator',
  CLAIM_OFFICER: 'Claims Officer',
  CUSTOMER: 'Customer',
};

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ACCEPTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
};

export const QUERY_KEYS = {
  CLAIMS: 'claims',
  CLAIM_DETAIL: 'claim-detail',
  DOCUMENTS: 'documents',
  NOTIFICATIONS: 'notifications',
  DASHBOARD_STATS: 'dashboard-stats',
  USER_PROFILE: 'user-profile',
} as const;

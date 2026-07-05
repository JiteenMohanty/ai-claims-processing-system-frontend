// ============================================================
// Shared domain types for the AI Claims Processing Platform
// ============================================================

// ------ Auth ------

export type UserRole = 'ADMIN' | 'CLAIM_OFFICER' | 'CUSTOMER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ------ Claims ------

export type ClaimStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'AI_REVIEW_IN_PROGRESS'
  | 'AI_REVIEW_COMPLETED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CLOSED';

export type ClaimType = 'HEALTH' | 'VEHICLE' | 'PROPERTY' | 'LIFE' | 'TRAVEL' | 'BUSINESS';

export interface Claim {
  id: string;
  policyNumber: string;
  claimantName: string;
  claimType: ClaimType;
  status: ClaimStatus;
  claimAmount: number;
  description: string;
  incidentDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimDetail extends Claim {
  documents: ClaimDocument[];
  statusHistory: ClaimStatusHistory[];
  aiAnalysis?: AiAnalysisResult;
}

export interface ClaimStatusHistory {
  id: string;
  oldStatus: ClaimStatus | null;
  newStatus: ClaimStatus;
  changedAt: string;
  changedBy: string;
  notes?: string;
}

export interface CreateClaimRequest {
  policyNumber: string;
  claimantName: string;
  claimType: ClaimType;
  claimAmount: number;
  description: string;
  incidentDate: string;
}

export interface UpdateClaimRequest {
  description?: string;
  claimAmount?: number;
  incidentDate?: string;
}

export interface ClaimActionRequest {
  notes?: string;
}

// ------ Documents ------

export type DocumentStatus = 'PENDING' | 'PROCESSED' | 'FAILED';
export type StorageProvider = 'local' | 's3';

export interface ClaimDocument {
  id: number;
  claimId: string;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  storagePath: string;
  storageProvider: StorageProvider;
  status: DocumentStatus;
  uploadedAt: string;
}

export interface UploadDocumentResponse {
  document: ClaimDocument;
  message: string;
}

// ------ AI Analysis ------

export interface AiAnalysisResult {
  id: string;
  claimId: string;
  riskScore: number;
  summary: string;
  fraudIndicators: string[];
  recommendedAction: string;
  policyNumberExtracted?: string;
  customerNameExtracted?: string;
  missingDocuments: string[];
  processedAt: string;
}

// ------ Notifications ------

export type NotificationSeverity = 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';

export interface Notification {
  id: string;
  title: string;
  message: string;
  severity: NotificationSeverity;
  read: boolean;
  createdAt: string;
  claimId?: string;
}

// ------ Pagination & API ------

export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp?: string;
  path?: string;
  fieldErrors?: Record<string, string[]>;
}

// ------ Dashboard ------

export interface DashboardStats {
  totalClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  pendingClaims: number;
  totalDocuments: number;
  aiProcessingQueue: number;
  unreadNotifications: number;
}

export interface ClaimsByStatus {
  status: ClaimStatus;
  count: number;
}

export interface ClaimsByType {
  claimType: ClaimType;
  count: number;
  totalAmount: number;
}

// ------ UI helpers ------

export type SortOrder = 'asc' | 'desc';

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  width?: number | string;
  render?: (value: unknown, row: T) => React.ReactNode;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

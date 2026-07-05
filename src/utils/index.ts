import type { AxiosError } from 'axios';
import type { ClaimStatus } from '../types/index';

/** Extracts the human-readable message from an API error response. */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  const axErr = err as AxiosError<{ message?: string }>;
  return axErr?.response?.data?.message ?? (err instanceof Error ? err.message : fallback);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const datePart = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
  const timePart = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d);
  return `${datePart}, ${timePart}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function getClaimStatusColor(
  status: ClaimStatus,
): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' {
  switch (status) {
    case 'SUBMITTED':
      return 'default';
    case 'UNDER_REVIEW':
      return 'info';
    case 'AI_REVIEW_IN_PROGRESS':
      return 'secondary';
    case 'AI_REVIEW_COMPLETED':
      return 'primary';
    case 'APPROVED':
      return 'success';
    case 'REJECTED':
      return 'error';
    case 'CLOSED':
      return 'warning';
    default:
      return 'default';
  }
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
}

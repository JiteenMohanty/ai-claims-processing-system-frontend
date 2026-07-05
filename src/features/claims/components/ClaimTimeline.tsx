import { Box, Chip, Typography } from '@mui/material';
import type { ClaimStatusHistory, ClaimStatus } from '@/types';
import { CLAIM_STATUS_LABELS } from '@constants/index';

interface ClaimTimelineProps {
  history: ClaimStatusHistory[];
}

const STATUS_COLORS: Record<
  ClaimStatus,
  'default' | 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info'
> = {
  SUBMITTED: 'info',
  UNDER_REVIEW: 'warning',
  AI_REVIEW_IN_PROGRESS: 'secondary',
  AI_REVIEW_COMPLETED: 'secondary',
  APPROVED: 'success',
  REJECTED: 'error',
  CLOSED: 'default',
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ClaimTimeline({ history }: ClaimTimelineProps) {
  if (history.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        No status history available.
      </Typography>
    );
  }

  return (
    <Box sx={{ position: 'relative', pl: 2 }}>
      {/* Vertical line */}
      <Box
        sx={{
          position: 'absolute',
          left: 11,
          top: 16,
          bottom: 16,
          width: 2,
          bgcolor: 'divider',
          zIndex: 0,
        }}
      />

      {history.map((entry, idx) => (
        <Box
          key={entry.id}
          sx={{
            display: 'flex',
            gap: 2,
            mb: idx < history.length - 1 ? 3 : 0,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* Dot */}
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: 'background.paper',
              border: '2px solid',
              borderColor:
                entry.newStatus === 'APPROVED'
                  ? 'success.main'
                  : entry.newStatus === 'REJECTED'
                    ? 'error.main'
                    : entry.newStatus === 'SUBMITTED'
                      ? 'info.main'
                      : 'divider',
              flexShrink: 0,
              mt: 0.5,
            }}
          />

          {/* Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
              <Chip
                label={CLAIM_STATUS_LABELS[entry.newStatus]}
                color={STATUS_COLORS[entry.newStatus]}
                size="small"
                variant="outlined"
              />
              {entry.oldStatus && (
                <Typography variant="caption" color="text.disabled">
                  from {CLAIM_STATUS_LABELS[entry.oldStatus]}
                </Typography>
              )}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {formatDate(entry.changedAt)} · {entry.changedBy}
            </Typography>
            {entry.notes && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  mt: 0.5,
                  p: 1,
                  bgcolor: 'background.default',
                  borderRadius: 1,
                  borderLeft: '3px solid',
                  borderColor: 'divider',
                }}
              >
                {entry.notes}
              </Typography>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

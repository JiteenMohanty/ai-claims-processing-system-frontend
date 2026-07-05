import Chip from '@mui/material/Chip';
import { CLAIM_STATUS_LABELS } from '@constants/index';
import { getClaimStatusColor } from '@utils/index';
import type { ClaimStatus } from '../../../types/index';

interface StatusBadgeProps {
  status: ClaimStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Chip label={CLAIM_STATUS_LABELS[status]} color={getClaimStatusColor(status)} size="small" />
  );
}

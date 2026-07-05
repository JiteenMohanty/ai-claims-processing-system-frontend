import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  InputAdornment,
  FormControl,
  InputLabel,
  type SelectChangeEvent,
} from '@mui/material';
import { Eye, Plus, Search, RefreshCw } from 'lucide-react';
import { claimsService } from '@services/claims.service';
import {
  CLAIM_STATUS_LABELS,
  CLAIM_TYPE_LABELS,
  DEFAULT_PAGE_SIZE,
  QUERY_KEYS,
  ROUTES,
} from '@constants/index';
import type { ClaimStatus } from '@/types';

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

const STATUS_OPTIONS: Array<{ label: string; value: string }> = [
  { label: 'All Statuses', value: '' },
  ...Object.entries(CLAIM_STATUS_LABELS).map(([value, label]) => ({ label, value })),
];

export function ClaimsListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [QUERY_KEYS.CLAIMS, { page, search, status: statusFilter }],
    queryFn: () =>
      claimsService.getAll({
        page: page - 1, // backend uses 0-based pages
        size: DEFAULT_PAGE_SIZE,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const claims = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleStatusChange = (e: SelectChangeEvent) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Page header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3,
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Claims
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage and review insurance claims
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() => navigate(ROUTES.CLAIM_CREATE)}
        >
          New Claim
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            placeholder="Search by claimant or policy…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            size="small"
            sx={{ flex: '1 1 260px', maxWidth: 380 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} color="#5A6778" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={statusFilter} onChange={handleStatusChange}>
              {STATUS_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Tooltip title="Refresh">
            <IconButton onClick={() => void refetch()} size="small">
              <RefreshCw size={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Policy #</TableCell>
                <TableCell>Claimant</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">Loading claims…</Typography>
                  </TableCell>
                </TableRow>
              )}
              {isError && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="error">Failed to load claims.</Typography>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && !isError && claims.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">No claims found.</Typography>
                  </TableCell>
                </TableRow>
              )}
              {claims.map((claim) => (
                <TableRow
                  key={claim.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/claims/${claim.id}`)}
                >
                  <TableCell>
                    <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>
                      {claim.policyNumber}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {claim.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{claim.claimantName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{CLAIM_TYPE_LABELS[claim.claimType]}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={CLAIM_STATUS_LABELS[claim.status]}
                      color={STATUS_COLORS[claim.status]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${claim.claimAmount.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(claim.incidentDate).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                    <Tooltip title="View details">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => navigate(`/claims/${claim.id}`)}
                      >
                        <Eye size={16} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, newPage) => setPage(newPage)}
              color="primary"
              shape="rounded"
            />
          </Box>
        )}
      </Card>
    </Box>
  );
}

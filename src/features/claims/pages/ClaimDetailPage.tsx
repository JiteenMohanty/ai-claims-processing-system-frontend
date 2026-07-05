import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  ArrowLeft,
  CheckCircle,
  Download,
  FileText,
  Trash2,
  XCircle,
  Brain,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { claimsService } from '@services/claims.service';
import { documentsService } from '@services/documents.service';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS, QUERY_KEYS } from '@constants/index';
import { useAuth } from '@context/AuthContext';
import { ClaimTimeline } from '../components/ClaimTimeline';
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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type ActionType = 'approve' | 'reject';

export function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [confirmAction, setConfirmAction] = useState<ActionType | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [deleteDocId, setDeleteDocId] = useState<number | null>(null);

  const canAction = user?.role === 'ADMIN' || user?.role === 'CLAIM_OFFICER';

  const {
    data: claim,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [QUERY_KEYS.CLAIM_DETAIL, id],
    queryFn: () => claimsService.getById(id!),
    enabled: !!id,
  });

  const approveMutation = useMutation({
    mutationFn: () => claimsService.approve(id!, { notes: actionNotes }),
    onSuccess: () => {
      toast.success('Claim approved successfully');
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIM_DETAIL, id] });
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIMS] });
      setConfirmAction(null);
      setActionNotes('');
    },
    onError: () => {
      toast.error('Failed to approve claim');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => claimsService.reject(id!, { notes: actionNotes }),
    onSuccess: () => {
      toast.success('Claim rejected');
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIM_DETAIL, id] });
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIMS] });
      setConfirmAction(null);
      setActionNotes('');
    },
    onError: () => {
      toast.error('Failed to reject claim');
    },
  });

  const deleteDocMutation = useMutation({
    mutationFn: (docId: number) => documentsService.delete(docId),
    onSuccess: () => {
      toast.success('Document deleted');
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIM_DETAIL, id] });
      setDeleteDocId(null);
    },
    onError: () => {
      toast.error('Failed to delete document');
    },
  });

  const handleConfirm = () => {
    if (confirmAction === 'approve') approveMutation.mutate();
    else if (confirmAction === 'reject') rejectMutation.mutate();
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !claim) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Failed to load claim details.</Alert>
      </Box>
    );
  }

  const isPendingAction = approveMutation.isPending || rejectMutation.isPending;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Breadcrumb & back */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/claims')}
          size="small"
          variant="text"
          color="inherit"
        >
          Claims
        </Button>
        <Typography color="text.disabled">/</Typography>
        <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500 }}>
          {claim.policyNumber}
        </Typography>
      </Box>

      {/* Title row */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Claim {claim.id}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1, flexWrap: 'wrap' }}>
            <Chip
              label={CLAIM_STATUS_LABELS[claim.status]}
              color={STATUS_COLORS[claim.status]}
              size="small"
            />
            <Typography variant="body2" color="text.secondary">
              {CLAIM_TYPE_LABELS[claim.claimType]} · Submitted{' '}
              {new Date(claim.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* LEFT COLUMN */}
        <Grid size={{ xs: 12, lg: 8 }}>
          {/* Claim info */}
          <Card sx={{ mb: 3 }}>
            <CardHeader
              title="Claim Information"

              avatar={<FileText size={20} />}
            />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                {[
                  { label: 'Policy Number', value: claim.policyNumber },
                  { label: 'Claimant Name', value: claim.claimantName },
                  { label: 'Claim Type', value: CLAIM_TYPE_LABELS[claim.claimType] },
                  {
                    label: 'Claim Amount',
                    value: `$${claim.claimAmount.toLocaleString()}`,
                  },
                  {
                    label: 'Incident Date',
                    value: new Date(claim.incidentDate).toLocaleDateString(),
                  },
                  {
                    label: 'Last Updated',
                    value: new Date(claim.updatedAt).toLocaleString(),
                  },
                ].map(({ label, value }) => (
                  <Grid key={label} size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {label}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {value}
                    </Typography>
                  </Grid>
                ))}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    Description
                  </Typography>
                  <Typography variant="body2">{claim.description}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* AI Analysis */}
          {claim.aiAnalysis && (
            <Card sx={{ mb: 3 }}>
              <CardHeader
                title="AI Analysis"

                avatar={<Brain size={20} />}
                action={
                  <Chip
                    label={`Risk Score: ${claim.aiAnalysis.riskScore}/100`}
                    color={
                      claim.aiAnalysis.riskScore < 30
                        ? 'success'
                        : claim.aiAnalysis.riskScore < 60
                          ? 'warning'
                          : 'error'
                    }
                    variant="outlined"
                  />
                }
              />
              <Divider />
              <CardContent>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block' }}
                      gutterBottom
                    >
                      Summary
                    </Typography>
                    <Typography variant="body2">{claim.aiAnalysis.summary}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block' }}
                      gutterBottom
                    >
                      Recommended Action
                    </Typography>
                    <Chip
                      label={claim.aiAnalysis.recommendedAction}
                      color={
                        claim.aiAnalysis.recommendedAction === 'APPROVE' ? 'success' : 'warning'
                      }
                      size="small"
                    />
                  </Grid>
                  {claim.aiAnalysis.fraudIndicators.length > 0 && (
                    <Grid size={{ xs: 12 }}>
                      <Alert severity="warning" icon={<AlertTriangle size={18} />}>
                        <Typography variant="body2" gutterBottom sx={{ fontWeight: 600 }}>
                          Fraud Indicators Detected
                        </Typography>
                        <ul style={{ margin: 0, paddingLeft: 20 }}>
                          {claim.aiAnalysis.fraudIndicators.map((indicator) => (
                            <li key={indicator}>
                              <Typography variant="body2">{indicator}</Typography>
                            </li>
                          ))}
                        </ul>
                      </Alert>
                    </Grid>
                  )}
                  {claim.aiAnalysis.missingDocuments.length > 0 && (
                    <Grid size={{ xs: 12 }}>
                      <Alert severity="info">
                        <Typography variant="body2" gutterBottom sx={{ fontWeight: 600 }}>
                          Missing Documents
                        </Typography>
                        <ul style={{ margin: 0, paddingLeft: 20 }}>
                          {claim.aiAnalysis.missingDocuments.map((doc) => (
                            <li key={doc}>
                              <Typography variant="body2">{doc}</Typography>
                            </li>
                          ))}
                        </ul>
                      </Alert>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Documents */}
          <Card>
            <CardHeader title="Documents" titleTypographyProps={{ variant: 'h6' }} />
            <Divider />
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>File Name</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Uploaded</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {claim.documents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          No documents uploaded.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {claim.documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <Typography variant="body2">{doc.originalFileName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{formatFileSize(doc.fileSize)}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={doc.status}
                          color={
                            doc.status === 'PROCESSED'
                              ? 'success'
                              : doc.status === 'FAILED'
                                ? 'error'
                                : 'default'
                          }
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Download">
                          <IconButton
                            size="small"
                            onClick={() =>
                              void documentsService.download(doc.id, doc.originalFileName)
                            }
                          >
                            <Download size={15} />
                          </IconButton>
                        </Tooltip>
                        {canAction && (
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteDocId(doc.id)}
                            >
                              <Trash2 size={15} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        {/* RIGHT COLUMN */}
        <Grid size={{ xs: 12, lg: 4 }}>
          {/* Status card */}
          <Card sx={{ mb: 3 }}>
            <CardHeader title="Status" titleTypographyProps={{ variant: 'h6' }} />
            <Divider />
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Chip
                  label={CLAIM_STATUS_LABELS[claim.status]}
                  color={STATUS_COLORS[claim.status]}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                Last updated: {new Date(claim.updatedAt).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>

          {/* Quick actions */}
          {canAction && (
            <Card sx={{ mb: 3 }}>
              <CardHeader title="Quick Actions" titleTypographyProps={{ variant: 'h6' }} />
              <Divider />
              <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  startIcon={<CheckCircle size={18} />}
                  disabled={
                    claim.status === 'APPROVED' ||
                    claim.status === 'REJECTED' ||
                    claim.status === 'CLOSED'
                  }
                  onClick={() => setConfirmAction('approve')}
                >
                  Approve Claim
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  startIcon={<XCircle size={18} />}
                  disabled={
                    claim.status === 'APPROVED' ||
                    claim.status === 'REJECTED' ||
                    claim.status === 'CLOSED'
                  }
                  onClick={() => setConfirmAction('reject')}
                >
                  Reject Claim
                </Button>
                <Link
                  to={`/documents/upload?claimId=${claim.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <Button variant="text" fullWidth size="small">
                    Upload Document
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader title="Status History" titleTypographyProps={{ variant: 'h6' }} />
            <Divider />
            <CardContent>
              <ClaimTimeline history={claim.statusHistory} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Approve/Reject confirmation dialog */}
      <Dialog
        open={confirmAction !== null}
        onClose={() => {
          setConfirmAction(null);
          setActionNotes('');
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{confirmAction === 'approve' ? 'Approve Claim' : 'Reject Claim'}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            {confirmAction === 'approve'
              ? `Are you sure you want to approve claim ${claim.id}? This action will notify the claimant.`
              : `Are you sure you want to reject claim ${claim.id}? Please provide a reason below.`}
          </DialogContentText>
          <TextField
            label="Notes (optional)"
            multiline
            rows={3}
            fullWidth
            value={actionNotes}
            onChange={(e) => setActionNotes(e.target.value)}
            placeholder={
              confirmAction === 'reject' ? 'Enter rejection reason…' : 'Enter any additional notes…'
            }
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setConfirmAction(null);
              setActionNotes('');
            }}
            disabled={isPendingAction}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color={confirmAction === 'approve' ? 'success' : 'error'}
            onClick={handleConfirm}
            disabled={isPendingAction}
            startIcon={isPendingAction ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {isPendingAction ? 'Processing…' : confirmAction === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete document confirmation dialog */}
      <Dialog
        open={deleteDocId !== null}
        onClose={() => setDeleteDocId(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete Document</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this document? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDocId(null)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => deleteDocId !== null && deleteDocMutation.mutate(deleteDocId)}
            disabled={deleteDocMutation.isPending}
            startIcon={
              deleteDocMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {deleteDocMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

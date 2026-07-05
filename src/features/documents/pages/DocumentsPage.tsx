import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import { Download, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { claimsService } from '@services/claims.service';
import { documentsService } from '@services/documents.service';
import { QUERY_KEYS, ROUTES } from '@constants/index';
import { useAuth } from '@context/AuthContext';
import type { ClaimDocument, DocumentStatus } from '@/types';

const STATUS_COLOR: Record<DocumentStatus, 'default' | 'success' | 'error' | 'warning'> = {
  PENDING: 'warning',
  PROCESSED: 'success',
  FAILED: 'error',
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const claimIdFilter = searchParams.get('claimId') ?? '';
  const [deleteDocId, setDeleteDocId] = useState<number | null>(null);

  const canDelete = user?.role === 'ADMIN' || user?.role === 'CLAIM_OFFICER';

  const { data: documents, isLoading } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENTS, claimIdFilter],
    queryFn: async () => {
      if (claimIdFilter) {
        return documentsService.getByClaimId(claimIdFilter);
      }
      // No global "get all documents" endpoint — aggregate documents across every
      // claim so the list reflects real uploads only.
      const claimsPage = await claimsService.getAll({ page: 0, size: 1000 });
      const perClaimDocs = await Promise.all(
        claimsPage.content.map((claim) =>
          documentsService.getByClaimId(claim.id).catch(() => [] as ClaimDocument[]),
        ),
      );
      return perClaimDocs.flat();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => documentsService.delete(id),
    onSuccess: () => {
      toast.success('Document deleted');
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DOCUMENTS] });
      setDeleteDocId(null);
    },
    onError: () => {
      toast.error('Failed to delete document');
    },
  });

  const docs = documents ?? [];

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
            Documents
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {claimIdFilter
              ? `Showing documents for claim ${claimIdFilter}`
              : 'All uploaded documents across claims'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Plus size={18} />}
          onClick={() =>
            navigate(
              claimIdFilter
                ? `${ROUTES.DOCUMENT_UPLOAD}?claimId=${claimIdFilter}`
                : ROUTES.DOCUMENT_UPLOAD,
            )
          }
        >
          Upload Document
        </Button>
      </Box>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>File Name</TableCell>
                <TableCell>Claim ID</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Uploaded</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && docs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      No documents found.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {docs.map((doc) => (
                <TableRow key={doc.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {doc.originalFileName}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {doc.contentType}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="text"
                      size="small"
                      sx={{ p: 0, minWidth: 0, textTransform: 'none' }}
                      onClick={() => navigate(`/claims/${doc.claimId}`)}
                    >
                      {doc.claimId}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatFileSize(doc.fileSize)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={doc.status}
                      color={STATUS_COLOR[doc.status]}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Download">
                      <IconButton
                        size="small"
                        onClick={() => void documentsService.download(doc.id, doc.originalFileName)}
                      >
                        <Download size={15} />
                      </IconButton>
                    </Tooltip>
                    {canDelete && (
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

      {/* Delete confirmation dialog */}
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
            onClick={() => deleteDocId !== null && deleteMutation.mutate(deleteDocId)}
            disabled={deleteMutation.isPending}
            startIcon={
              deleteMutation.isPending ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

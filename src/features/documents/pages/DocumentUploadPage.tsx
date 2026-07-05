import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  LinearProgress,
  MenuItem,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { CloudUpload, FileText, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { claimsService } from '@services/claims.service';
import { documentsService } from '@services/documents.service';
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE_BYTES, QUERY_KEYS } from '@constants/index';

interface FileEntry {
  file: File;
  progress: number;
  done: boolean;
  error: string | null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentUploadPage() {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [selectedClaimId, setSelectedClaimId] = useState(searchParams.get('claimId') ?? '');
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [rejectedFiles, setRejectedFiles] = useState<string[]>([]);

  const { data: claimsPage, isLoading: claimsLoading } = useQuery({
    queryKey: [QUERY_KEYS.CLAIMS, 'upload-select'],
    queryFn: () => claimsService.getAll({ page: 0, size: 1000 }),
  });
  const claimOptions = claimsPage?.content ?? [];

  const onDrop = useCallback(
    (
      accepted: File[],
      fileRejections: Array<{
        file: File;
        errors: ReadonlyArray<{ code: string; message: string }>;
      }>,
    ) => {
      const newEntries: FileEntry[] = accepted.map((f) => ({
        file: f,
        progress: 0,
        done: false,
        error: null,
      }));
      setFiles((prev) => [...prev, ...newEntries]);

      if (fileRejections.length > 0) {
        const names = fileRejections.map((r) => r.file.name);
        setRejectedFiles(names);
      } else {
        setRejectedFiles([]);
      }
    },
    [],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE_BYTES,
    multiple: true,
  });

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpload = async () => {
    if (!selectedClaimId) {
      toast.error('Please select a claim first');
      return;
    }
    if (files.length === 0) {
      toast.error('Please add at least one file');
      return;
    }

    setIsUploading(true);
    let successCount = 0;

    for (let i = 0; i < files.length; i++) {
      const entry = files[i];
      if (entry.done) continue;

      try {
        await documentsService.upload(selectedClaimId, entry.file, (progress) => {
          setFiles((prev) => prev.map((f, idx) => (idx === i ? { ...f, progress } : f)));
        });
        setFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, progress: 100, done: true } : f)),
        );
        successCount++;
      } catch {
        setFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, error: 'Upload failed', progress: 0 } : f)),
        );
      }
    }

    setIsUploading(false);

    if (successCount > 0) {
      toast.success(`${successCount} file${successCount > 1 ? 's' : ''} uploaded successfully`);
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DOCUMENTS] });
      // Keep completed files visible but clear pending ones
      setFiles((prev) => prev.filter((f) => !f.done));
    }
  };

  const pendingCount = files.filter((f) => !f.done).length;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Page header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Upload Document
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Attach supporting documents to an existing claim
        </Typography>
      </Box>

      <Box sx={{ maxWidth: 720 }}>
        {/* Step 1: Select claim */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Step 1: Select Claim
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <TextField
              select
              label="Claim"
              value={selectedClaimId}
              onChange={(e) => setSelectedClaimId(e.target.value)}
              fullWidth
              disabled={claimsLoading}
              helperText={
                claimsLoading
                  ? 'Loading claims…'
                  : claimOptions.length === 0
                    ? 'No claims found — create a claim first'
                    : 'Choose the claim this document belongs to'
              }
              size="medium"
            >
              <MenuItem value="">
                <em>— Select a claim —</em>
              </MenuItem>
              {claimOptions.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {`${c.id} · ${c.policyNumber} · ${c.claimantName}`}
                </MenuItem>
              ))}
            </TextField>
          </CardContent>
        </Card>

        {/* Step 2: Drop zone */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Step 2: Select Files
            </Typography>
            <Divider sx={{ mb: 3 }} />

            {/* Dropzone */}
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'divider',
                borderRadius: 2,
                p: 5,
                textAlign: 'center',
                cursor: 'pointer',
                bgcolor: isDragActive ? 'primary.50' : 'background.default',
                transition: 'all 0.2s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: 'action.hover',
                },
              }}
            >
              <input {...getInputProps()} />
              <CloudUpload
                size={40}
                color={isDragActive ? '#0F4C81' : '#94A3B8'}
                style={{ marginBottom: 12 }}
              />
              <Typography variant="body1" gutterBottom sx={{ fontWeight: 500 }}>
                {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                or{' '}
                <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                  click to browse
                </Box>
              </Typography>
              <Typography variant="caption" color="text.disabled">
                PDF, PNG, JPG, DOC, DOCX · Max {MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB per file
              </Typography>
            </Box>

            {/* Rejected files warning */}
            {rejectedFiles.length > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }} onClose={() => setRejectedFiles([])}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  The following files were rejected (invalid type or exceeds size limit):
                </Typography>
                {rejectedFiles.map((name) => (
                  <Typography key={name} variant="body2">
                    · {name}
                  </Typography>
                ))}
              </Alert>
            )}

            {/* File list */}
            {files.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" gutterBottom sx={{ fontWeight: 600 }}>
                  Selected Files ({files.length})
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {files.map((entry, idx) => (
                    <Box
                      key={`${entry.file.name}-${idx}`}
                      sx={{
                        p: 1.5,
                        border: '1px solid',
                        borderColor: entry.error
                          ? 'error.main'
                          : entry.done
                            ? 'success.main'
                            : 'divider',
                        borderRadius: 1.5,
                        bgcolor: 'background.paper',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          mb: entry.progress > 0 && !entry.done ? 1 : 0,
                        }}
                      >
                        <FileText
                          size={18}
                          color={entry.error ? '#D32F2F' : entry.done ? '#2E7D32' : '#5A6778'}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                            {entry.file.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatFileSize(entry.file.size)}
                            {entry.done && (
                              <Box component="span" sx={{ color: 'success.main', ml: 1 }}>
                                Uploaded
                              </Box>
                            )}
                            {entry.error && (
                              <Box component="span" sx={{ color: 'error.main', ml: 1 }}>
                                {entry.error}
                              </Box>
                            )}
                          </Typography>
                        </Box>
                        {!entry.done && (
                          <Tooltip title="Remove">
                            <IconButton
                              size="small"
                              onClick={() => removeFile(idx)}
                              disabled={isUploading}
                            >
                              <X size={14} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>

                      {/* Progress bar */}
                      {entry.progress > 0 && !entry.done && !entry.error && (
                        <LinearProgress
                          variant="determinate"
                          value={entry.progress}
                          sx={{ height: 4, borderRadius: 2 }}
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Upload button */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={() => {
              setFiles([]);
              setRejectedFiles([]);
            }}
            disabled={isUploading || files.length === 0}
          >
            Clear All
          </Button>
          <Button
            variant="contained"
            onClick={() => void handleUpload()}
            disabled={isUploading || pendingCount === 0 || !selectedClaimId}
            startIcon={
              isUploading ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <CloudUpload size={18} />
              )
            }
          >
            {isUploading
              ? 'Uploading…'
              : `Upload ${pendingCount > 0 ? pendingCount : ''} File${pendingCount !== 1 ? 's' : ''}`}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

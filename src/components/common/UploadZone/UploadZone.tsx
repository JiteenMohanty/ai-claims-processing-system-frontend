import { useCallback, useEffect, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { UploadCloud } from 'lucide-react';
import { formatFileSize } from '@utils/index';

interface UploadZoneProps {
  onFilesAccepted: (files: File[]) => void;
  maxSize?: number;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  disabled?: boolean;
}

export function UploadZone({
  onFilesAccepted,
  maxSize = 10 * 1024 * 1024,
  accept,
  multiple = true,
  disabled = false,
}: UploadZoneProps) {
  const [rejectionErrors, setRejectionErrors] = useState<string[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      setRejectionErrors([]);

      if (fileRejections.length > 0) {
        const errors: string[] = [];
        fileRejections.forEach(({ file, errors: fileErrors }) => {
          fileErrors.forEach((err) => {
            if (err.code === 'file-too-large') {
              errors.push(`"${file.name}" exceeds the maximum size of ${formatFileSize(maxSize)}.`);
            } else if (err.code === 'file-invalid-type') {
              errors.push(`"${file.name}" is not an accepted file type.`);
            } else {
              errors.push(`"${file.name}": ${err.message}`);
            }
          });
        });
        setRejectionErrors(errors);
      }

      if (acceptedFiles.length > 0) {
        onFilesAccepted(acceptedFiles);
      }
    },
    [onFilesAccepted, maxSize],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple,
    disabled,
  });

  // Clear errors if user starts a new drag
  useEffect(() => {
    if (isDragActive) setRejectionErrors([]);
  }, [isDragActive]);

  const borderColor = isDragReject ? 'error.main' : isDragActive ? 'primary.main' : 'divider';

  const bgColor = isDragActive && !isDragReject ? 'rgba(15, 76, 129, 0.04)' : 'transparent';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box
        {...getRootProps()}
        sx={{
          border: '2px dashed',
          borderColor,
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          backgroundColor: bgColor,
          transition: 'border-color 0.2s, background-color 0.2s',
          opacity: disabled ? 0.5 : 1,
          '&:hover': disabled
            ? {}
            : {
                borderColor: 'primary.main',
                backgroundColor: 'rgba(15, 76, 129, 0.04)',
              },
        }}
      >
        <input {...getInputProps()} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            color: isDragActive && !isDragReject ? 'primary.main' : 'text.secondary',
          }}
        >
          <UploadCloud size={36} />
          <Box>
            <Typography variant="body2" color="inherit" sx={{ fontWeight: 600 }}>
              {isDragActive && !isDragReject
                ? 'Drop files here'
                : 'Drag & drop files here, or click to browse'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              Maximum file size: {formatFileSize(maxSize)}
              {accept ? `. Accepted types: ${Object.values(accept).flat().join(', ')}` : ''}
            </Typography>
          </Box>
        </Box>
      </Box>

      {rejectionErrors.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {rejectionErrors.map((err) => (
            <Alert key={err} severity="error" variant="outlined" sx={{ py: 0.5 }}>
              <Typography variant="caption">{err}</Typography>
            </Alert>
          ))}
        </Box>
      )}
    </Box>
  );
}

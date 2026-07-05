import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { FileX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <Card>
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 6,
            px: 3,
            textAlign: 'center',
          }}
        >
          <Box
            sx={{
              color: 'text.disabled',
              mb: 2,
              '& svg': { width: 48, height: 48 },
            }}
          >
            {icon ?? <FileX />}
          </Box>

          <Typography variant="h6" color="text.primary" gutterBottom sx={{ fontWeight: 600 }}>
            {title}
          </Typography>

          {description && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 360, mb: action ? 3 : 0 }}
            >
              {description}
            </Typography>
          )}

          {action && <Box sx={{ mt: description ? 0 : 2 }}>{action}</Box>}
        </Box>
      </CardContent>
    </Card>
  );
}

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        height: 48,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8FAFC',
        borderTop: '1px solid',
        borderColor: 'divider',
        px: 3,
        flexShrink: 0,
      }}
    >
      <Typography variant="caption" color="text.secondary">
        © 2026 AI Claims Processing Platform. All rights reserved.
      </Typography>
    </Box>
  );
}

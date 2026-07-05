import { Box, Card, CardContent, Typography } from '@mui/material';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';

function PageHeader({ title }: { title: string }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Box>
  );
}

export function NotificationsPage() {
  return (
    <Box>
      <PageHeader title="Notifications" />

      <Card>
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
            textAlign: 'center',
          }}
        >
          <NotificationsOutlinedIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Notification service coming soon
          </Typography>
          <Typography variant="body2" color="text.disabled">
            You will receive real-time alerts for claim updates and AI analysis results here.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

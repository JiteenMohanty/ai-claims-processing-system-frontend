import { Box, Card, CardContent, CardHeader, Divider, Typography } from '@mui/material';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';

function PageHeader({ title }: { title: string }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Box>
  );
}

interface SettingsCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  comingSoonText: string;
}

function SettingsCard({ icon, title, description, comingSoonText }: SettingsCardProps) {
  return (
    <Card>
      <CardHeader
        avatar={icon}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
        }
        subheader={
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        }
      />
      <Divider />
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {comingSoonText}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function SettingsPage() {
  return (
    <Box>
      <PageHeader title="Settings" />

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <SettingsCard
          icon={<AccountCircleOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />}
          title="Account Settings"
          description="Manage your account details, password, and preferences."
          comingSoonText="Account settings are coming soon. You will be able to update your password, language preference, and timezone here."
        />

        <SettingsCard
          icon={<NotificationsOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />}
          title="Notification Preferences"
          description="Control how and when you receive notifications."
          comingSoonText="Notification preferences are coming soon. You will be able to configure email alerts, in-app notifications, and digest frequency here."
        />

        <SettingsCard
          icon={<SecurityOutlinedIcon sx={{ color: 'primary.main', fontSize: 28 }} />}
          title="Security"
          description="Manage two-factor authentication and active sessions."
          comingSoonText="Security settings are coming soon. You will be able to enable two-factor authentication and review active login sessions here."
        />
      </Box>
    </Box>
  );
}

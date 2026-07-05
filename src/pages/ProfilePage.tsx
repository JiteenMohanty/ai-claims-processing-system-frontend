import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '@context/AuthContext';
import { ROLE_LABELS } from '@constants/index';

function PageHeader({ title }: { title: string }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Box>
  );
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <Box>
      <PageHeader title="Profile" />

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
        {/* Profile summary card */}
        <Card sx={{ flex: '0 0 auto', width: { xs: '100%', md: 280 } }}>
          <CardContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 4,
              textAlign: 'center',
            }}
          >
            <Avatar
              sx={{
                width: 80,
                height: 80,
                fontSize: '1.75rem',
                fontWeight: 700,
                bgcolor: 'primary.main',
                mb: 2,
              }}
            >
              {getInitials(user.firstName, user.lastName)}
            </Avatar>

            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {fullName}
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {user.email}
            </Typography>

            <Chip label={ROLE_LABELS[user.role]} color="primary" size="small" variant="outlined" />

            <Typography variant="caption" color="text.disabled" sx={{ mt: 2 }}>
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </Typography>
          </CardContent>
        </Card>

        {/* Edit profile card */}
        <Card sx={{ flex: 1 }}>
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 2,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Edit Profile
              </Typography>
              <Chip label="Coming soon" size="small" color="default" variant="outlined" />
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box
              component="form"
              sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
              noValidate
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  flexDirection: { xs: 'column', sm: 'row' },
                }}
              >
                <TextField label="First Name" value={user.firstName} disabled fullWidth />
                <TextField label="Last Name" value={user.lastName} disabled fullWidth />
              </Box>

              <TextField label="Email Address" value={user.email} disabled fullWidth type="email" />

              <TextField label="Role" value={ROLE_LABELS[user.role]} disabled fullWidth />

              <Typography variant="caption" color="text.secondary">
                Profile editing will be available in a future release. Contact your administrator to
                update your account details.
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

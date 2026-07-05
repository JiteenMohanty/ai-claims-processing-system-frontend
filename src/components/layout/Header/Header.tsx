import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Bell, LogOut, Menu as MenuIcon, User } from 'lucide-react';
import { useAuth } from '@context/AuthContext';
import type { User as UserType } from '../../../types/index';
import { ROUTES } from '@constants/index';

interface HeaderProps {
  onMenuClick: () => void;
  user: UserType | null;
}

function getInitials(user: UserType): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

export function Header({ onMenuClick, user }: HeaderProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleAvatarClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProfile = () => {
    handleMenuClose();
    navigate(ROUTES.PROFILE);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate(ROUTES.LOGIN);
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: 'background.paper',
        color: 'text.primary',
        height: 64,
        justifyContent: 'center',
      }}
    >
      <Toolbar sx={{ minHeight: '64px !important', px: { xs: 2, sm: 3 } }}>
        {/* Left: hamburger + brand */}
        <IconButton
          edge="start"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          sx={{ mr: 1.5, color: 'text.secondary' }}
        >
          <MenuIcon size={22} />
        </IconButton>

        <Typography
          variant="h6"
          color="primary.main"
          sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}
        >
          Claims Platform
        </Typography>

        <Box sx={{ flex: 1 }} />

        {/* Right: notifications + avatar */}
        <IconButton
          aria-label="Notifications"
          onClick={() => navigate(ROUTES.NOTIFICATIONS)}
          sx={{ color: 'text.secondary' }}
        >
          <Bell size={20} />
        </IconButton>

        <IconButton
          onClick={handleAvatarClick}
          aria-label="Account menu"
          aria-controls={anchorEl ? 'account-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={anchorEl ? 'true' : undefined}
          sx={{ ml: 0.5 }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              fontSize: '0.875rem',
              fontWeight: 700,
              bgcolor: 'primary.main',
            }}
          >
            {user ? getInitials(user) : <User size={18} />}
          </Avatar>
        </IconButton>

        <Menu
          id="account-menu"
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              elevation: 3,
              sx: { mt: 0.5, minWidth: 180, borderRadius: 2 },
            },
          }}
        >
          {user && (
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {user.firstName} {user.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
          )}
          {user && <Divider />}

          <MenuItem onClick={handleProfile} sx={{ gap: 1.5 }}>
            <ListItemIcon sx={{ minWidth: 'auto' }}>
              <User size={16} />
            </ListItemIcon>
            Profile
          </MenuItem>

          <Divider />

          <MenuItem onClick={handleLogout} sx={{ gap: 1.5, color: 'error.main' }}>
            <ListItemIcon sx={{ minWidth: 'auto', color: 'error.main' }}>
              <LogOut size={16} />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

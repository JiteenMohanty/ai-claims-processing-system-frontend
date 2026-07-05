import { useNavigate, useLocation } from 'react-router-dom';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import {
  Bell,
  Cpu,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
} from 'lucide-react';
import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants/index';
import type React from 'react';

const SIDEBAR_WIDTH = 260;

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: <LayoutDashboard size={20} /> },
  { label: 'Claims', path: ROUTES.CLAIMS, icon: <FileText size={20} /> },
  { label: 'Documents', path: ROUTES.DOCUMENTS, icon: <FolderOpen size={20} /> },
  { label: 'AI Processing', path: ROUTES.AI_PROCESSING, icon: <Cpu size={20} /> },
  { label: 'Notifications', path: ROUTES.NOTIFICATIONS, icon: <Bell size={20} /> },
  { label: 'Profile', path: ROUTES.PROFILE, icon: <User size={20} /> },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: <Settings size={20} /> },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  variant: 'permanent' | 'temporary';
}

export function Sidebar({ open, onClose, variant }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleNav = (path: string) => {
    navigate(path);
    if (variant === 'temporary') onClose();
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const drawerContent = (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      {/* Spacer aligns content below the AppBar */}
      <Toolbar sx={{ minHeight: '64px !important' }} />

      <Divider />

      {/* Brand label visible on temporary/mobile drawer */}
      {variant === 'temporary' && (
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700 }}>
            Claims Platform
          </Typography>
        </Box>
      )}

      <List component="nav" sx={{ flex: 1, pt: 1, px: 0.5 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.path}
            selected={isActive(item.path)}
            onClick={() => handleNav(item.path)}
            aria-current={isActive(item.path) ? 'page' : undefined}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>
              {item.badge ? (
                <Badge badgeContent={item.badge} color="error">
                  {item.icon}
                </Badge>
              ) : (
                item.icon
              )}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              slotProps={{
                primary: {
                  variant: 'body2',
                  sx: { fontWeight: isActive(item.path) ? 600 : 400 },
                },
              }}
            />
          </ListItemButton>
        ))}
      </List>

      <Divider />

      <Box sx={{ p: 1 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            color: 'error.main',
            '& .MuiListItemIcon-root': { color: 'error.main' },
            '&:hover': { bgcolor: 'error.light', color: 'error.dark' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <LogOut size={20} />
          </ListItemIcon>
          <ListItemText
            primary="Logout"
            slotProps={{ primary: { variant: 'body2', sx: { fontWeight: 500 } } }}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  if (variant === 'permanent') {
    return (
      <Drawer
        variant="permanent"
        open
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}

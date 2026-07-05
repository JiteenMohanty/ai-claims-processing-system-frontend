import { useState, useCallback } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Header } from '@components/layout';
import { Sidebar } from '@components/layout';
import { Footer } from '@components/layout';
import { useAuth } from '@context/AuthContext';

const SIDEBAR_WIDTH = 260;
const APPBAR_HEIGHT = 64;

export function AppLayout() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const { user } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header onMenuClick={toggleSidebar} user={user} />

      <Sidebar
        open={sidebarOpen}
        onClose={closeSidebar}
        variant={isDesktop ? 'permanent' : 'temporary'}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          mt: `${APPBAR_HEIGHT}px`,
          ml: isDesktop && sidebarOpen ? `${SIDEBAR_WIDTH}px` : 0,
          transition: theme.transitions.create('margin-left', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          minHeight: `calc(100vh - ${APPBAR_HEIGHT}px)`,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Box sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
        <Footer />
      </Box>
    </Box>
  );
}

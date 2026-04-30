import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
  useMediaQuery,
  Divider,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Category as CategoryIcon,
  VerifiedUser as VerifiedIcon,
  Assignment as TaskIcon,
  Receipt as TransactionIcon,
  SupportAgent as TicketIcon,
  Settings as SettingsIcon,
  Payment as PaymentIcon,
  Report as ReportIcon,
} from '@mui/icons-material';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
  { label: 'Users', icon: <PeopleIcon />, path: '/admin/users' },
  { label: 'Categories', icon: <CategoryIcon />, path: '/admin/categories' },
  { label: 'Verification', icon: <VerifiedIcon />, path: '/admin/verification' },
  { label: 'Tasks', icon: <TaskIcon />, path: '/admin/tasks' },
  { label: 'Transactions', icon: <TransactionIcon />, path: '/admin/transactions' },
  { label: 'Tickets', icon: <TicketIcon />, path: '/admin/tickets' },
  { label: 'Reports', icon: <ReportIcon />, path: '/admin/reports' },
  { label: 'Settings', icon: <SettingsIcon />, path: '/admin/settings' },
];

export default function Sidebar({ open, mobileOpen, onMobileClose, drawerWidth, collapsedWidth }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const currentWidth = open ? drawerWidth : collapsedWidth;

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(180deg, #141820 0%, #0B0E14 100%)'
          : 'linear-gradient(180deg, #FFFFFF 0%, #F8F9FA 100%)',
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: open ? 3 : 0,
          py: 2.5,
          justifyContent: open ? 'flex-start' : 'center',
          minHeight: 72,
        }}
      >
        <Avatar
          sx={{
            width: 40,
            height: 40,
            background: 'linear-gradient(135deg, #385e48 0%, #5b8069 100%)',
            fontWeight: 800,
            fontSize: '1rem',
          }}
        >
          FP
        </Avatar>
        {open && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
              FixPay
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', fontWeight: 500 }}>
              Admin Panel
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ mx: open ? 2 : 1, opacity: 0.5 }} />

      {/* Navigation */}
      <List sx={{ flex: 1, px: open ? 1.5 : 0.5, py: 1 }}>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Tooltip key={item.path} title={!open ? item.label : ''} placement="right" arrow>
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) onMobileClose();
                  }}
                  sx={{
                    borderRadius: 2.5,
                    mx: 0.5,
                    py: 1.2,
                    px: open ? 2 : 0,
                    justifyContent: open ? 'flex-start' : 'center',
                    minHeight: 48,
                    backgroundColor: active
                      ? theme.palette.mode === 'dark'
                        ? 'rgba(56, 94, 72, 0.15)'
                        : 'rgba(56, 94, 72, 0.08)'
                      : 'transparent',
                    color: active ? theme.palette.primary.main : theme.palette.text.secondary,
                    '&:hover': {
                      backgroundColor: active
                        ? theme.palette.mode === 'dark'
                          ? 'rgba(56, 94, 72, 0.2)'
                          : 'rgba(56, 94, 72, 0.12)'
                        : theme.palette.mode === 'dark'
                          ? 'rgba(255,255,255,0.04)'
                          : 'rgba(0,0,0,0.04)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: open ? 40 : 'unset',
                      color: 'inherit',
                      justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {open && (
                    <ListItemText
                      primary={
                        <Typography
                          sx={{
                            fontWeight: active ? 600 : 500,
                            fontSize: '0.875rem',
                            color: 'inherit',
                          }}
                        >
                          {item.label}
                        </Typography>
                      }
                    />
                  )}
                  {active && open && (
                    <Box
                      sx={{
                        width: 4,
                        height: 24,
                        borderRadius: 2,
                        background: 'linear-gradient(180deg, #385e48 0%, #5b8069 100%)',
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            </Tooltip>
          );
        })}
      </List>

      <Divider sx={{ mx: open ? 2 : 1, opacity: 0.5 }} />

      {/* Footer */}
      {open && (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            FixPay Admin v1.0
          </Typography>
        </Box>
      )}
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            border: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        '& .MuiDrawer-paper': {
          width: currentWidth,
          border: 'none',
          borderRight: `1px solid ${theme.palette.divider}`,
          overflowX: 'hidden',
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        },
      }}
      open
    >
      {drawerContent}
    </Drawer>
  );
}

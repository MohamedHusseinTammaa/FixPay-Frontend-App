import React from 'react';
import { Box, Typography, Button, Avatar, useTheme } from '@mui/material';
import { Lock } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.palette.mode === 'dark'
          ? 'radial-gradient(ellipse at top, #1a2e1f 0%, #0B0E14 60%)'
          : 'radial-gradient(ellipse at top, #e2ebd8 0%, #F5F2ED 60%)',
        gap: 2,
        p: 3,
      }}
    >
      <Avatar sx={{ width: 80, height: 80, bgcolor: 'error.main', mb: 1 }}>
        <Lock sx={{ fontSize: 40 }} />
      </Avatar>
      <Typography variant="h4" fontWeight={800}>Access Denied</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', maxWidth: 400 }}>
        You don't have permission to access the admin dashboard. Only users with the <strong>admin</strong> role can view this area.
      </Typography>
      <Button variant="contained" onClick={() => navigate('/login')} sx={{ mt: 2 }}>
        Go to Login
      </Button>
    </Box>
  );
}

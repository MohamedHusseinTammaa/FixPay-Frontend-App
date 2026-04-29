import React from 'react';
import { Box, Typography, CircularProgress, useTheme } from '@mui/material';

export default function PageLoader({ message = 'Loading...' }) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60vh',
        gap: 2,
      }}
    >
      <CircularProgress
        size={48}
        thickness={3}
        sx={{
          color: theme.palette.primary.main,
        }}
      />
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {message}
      </Typography>
    </Box>
  );
}

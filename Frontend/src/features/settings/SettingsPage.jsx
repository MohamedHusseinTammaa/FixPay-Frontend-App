import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, TextField, Button, Switch,
  FormControlLabel, Divider, Alert, useTheme, InputAdornment,
} from '@mui/material';
import { Save, Key, ToggleOn, Percent } from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { settingsApi } from '../../api/services';

export default function SettingsPage() {
  const theme = useTheme();

  const [platformFee, setPlatformFee] = useState(10);
  const [features, setFeatures] = useState({
    liveTracking: true,
    aiVerification: true,
    counterOffers: true,
    chatSystem: true,
    emailNotifications: true,
  });
  const [apiKeys, setApiKeys] = useState({
    verificationService: '••••••••••••••••',
    paymentGateway: '••••••••••••••••',
    emailService: '••••••••••••••••',
  });

  const saveMutation = useMutation({
    mutationFn: (data) => settingsApi.update(data),
    onSuccess: () => toast.success('Settings saved'),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save'),
  });

  const handleToggleFeature = (key) => {
    setFeatures((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    saveMutation.mutate({ platformFee, features, apiKeys });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Settings</Typography>
          <Typography variant="body2" color="text.secondary">Configure platform-wide settings</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Save />}
          onClick={handleSave}
          disabled={saveMutation.isPending}
          sx={{
            background: 'linear-gradient(135deg, #6C63FF 0%, #918AFF 100%)',
            '&:hover': { background: 'linear-gradient(135deg, #5B54E0 0%, #7E77FF 100%)' },
          }}
        >
          {saveMutation.isPending ? 'Saving...' : 'Save All'}
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Platform Fee */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Percent sx={{ color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={700}>Platform Fee</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                The percentage fee deducted from each transaction as platform revenue.
              </Typography>
              <TextField
                fullWidth
                type="number"
                value={platformFee}
                onChange={(e) => setPlatformFee(Number(e.target.value))}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  inputProps: { min: 0, max: 50, step: 0.5 },
                }}
              />
              <Alert severity="info" sx={{ mt: 2, borderRadius: 2 }}>
                Current fee: {platformFee}% — Changing this applies to all new transactions.
              </Alert>
            </CardContent>
          </Card>
        </Grid>

        {/* Feature Flags */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <ToggleOn sx={{ color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={700}>Feature Flags</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Toggle platform features on or off instantly.
              </Typography>
              {Object.entries(features).map(([key, enabled]) => (
                <Box key={key}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={enabled}
                        onChange={() => handleToggleFeature(key)}
                        color="primary"
                      />
                    }
                    label={
                      <Typography variant="body2" fontWeight={500}>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                      </Typography>
                    }
                    sx={{ width: '100%', ml: 0, py: 0.5 }}
                  />
                  <Divider sx={{ opacity: 0.3 }} />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* API Keys */}
        <Grid size={12}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Key sx={{ color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={700}>API Key Management</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Manage keys for third-party service integrations. Keys are masked for security.
              </Typography>
              <Grid container spacing={2}>
                {Object.entries(apiKeys).map(([key, value]) => (
                  <Grid size={{ xs: 12, md: 4 }} key={key}>
                    <TextField
                      fullWidth
                      label={key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                      value={value}
                      onChange={(e) => setApiKeys((prev) => ({ ...prev, [key]: e.target.value }))}
                      type="password"
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><Key sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment>,
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

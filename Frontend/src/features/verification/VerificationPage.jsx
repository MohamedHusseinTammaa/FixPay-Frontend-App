import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Card, CardContent, Tabs, Tab, Chip, Avatar, Grid,
  Dialog, DialogTitle, DialogContent, IconButton, Button, useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Close, CheckCircle, Cancel, HourglassTop, VerifiedUser } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { userApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import PageLoader from '../../components/PageLoader';

const TABS = ['all', 'pending', 'verified', 'failed', 'unverified'];

export default function VerificationPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);

  const { data: res, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userApi.getAll(),
  });

  const users = res?.data?.data?.users || res?.data?.users || [];

  const reviewMutation = useMutation({
    mutationFn: ({ id, data }) => userApi.reviewIdentity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['users']);
      toast.success('Verification updated');
      setSelectedUser(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Action failed'),
  });

  const filteredUsers = useMemo(() => {
    const status = TABS[tab];
    if (status === 'all') return users;
    return users.filter((u) => u.identityVerification?.status === status);
  }, [users, tab]);

  const tabCounts = useMemo(() => ({
    all: users.length,
    pending: users.filter((u) => u.identityVerification?.status === 'pending').length,
    verified: users.filter((u) => u.identityVerification?.status === 'verified').length,
    failed: users.filter((u) => u.identityVerification?.status === 'failed').length,
    unverified: users.filter((u) => !u.identityVerification?.status || u.identityVerification?.status === 'unverified').length,
  }), [users]);

  const columns = [
    {
      field: 'avatar', headerName: '', width: 60, sortable: false,
      renderCell: (p) => (
        <Avatar src={p.row.avatar} sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem', fontWeight: 700 }}>
          {p.row.name?.first?.[0] || p.row.userName?.[0] || '?'}
        </Avatar>
      ),
    },
    {
      field: 'name', headerName: 'Name', flex: 1, minWidth: 150,
      valueGetter: (v, row) => row.name ? `${row.name.first || ''} ${row.name.last || ''}` : row.userName || 'N/A',
    },
    { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
    { field: 'role', headerName: 'Role', width: 110, renderCell: (p) => <StatusChip status={p.value} /> },
    {
      field: 'verificationStatus', headerName: 'Status', width: 130,
      valueGetter: (v, row) => row.identityVerification?.status || 'unverified',
      renderCell: (p) => <StatusChip status={p.value} />,
    },
    {
      field: 'similarity', headerName: 'Similarity', width: 100,
      valueGetter: (v, row) => row.identityVerification?.similarity != null ? `${row.identityVerification.similarity}%` : 'N/A',
    },
    {
      field: 'failReason', headerName: 'Fail Reason', flex: 1, minWidth: 180,
      valueGetter: (v, row) => row.identityVerification?.failReason || '—',
    },
    {
      field: 'actions', headerName: 'Actions', width: 120, sortable: false,
      renderCell: (p) => {
        if (p.row.identityVerification?.status !== 'pending') return null;
        return (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" color="success" onClick={() => reviewMutation.mutate({ id: p.row._id, data: { action: 'accept' } })}>
              <CheckCircle fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => reviewMutation.mutate({ id: p.row._id, data: { action: 'decline' } })}>
              <Cancel fontSize="small" />
            </IconButton>
          </Box>
        );
      },
    },
  ];

  if (isLoading) return <PageLoader />;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Identity Verification</Typography>
        <Typography variant="body2" color="text.secondary">Monitor and manage user verification processes</Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Pending', count: tabCounts.pending, color: 'warning.main', icon: <HourglassTop /> },
          { label: 'Verified', count: tabCounts.verified, color: 'success.main', icon: <CheckCircle /> },
          { label: 'Failed', count: tabCounts.failed, color: 'error.main', icon: <Cancel /> },
          { label: 'Unverified', count: tabCounts.unverified, color: 'text.secondary', icon: <VerifiedUser /> },
        ].map((item) => (
          <Grid size={{ xs: 6, sm: 3 }} key={item.label}>
            <Card>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 }, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: item.color, width: 44, height: 44 }}>{item.icon}</Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={800}>{item.count}</Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>{item.label}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{
            borderBottom: `1px solid ${theme.palette.divider}`,
            px: 2,
            '& .MuiTab-root': { fontWeight: 600, textTransform: 'none' },
          }}
        >
          {TABS.map((t, i) => (
            <Tab key={t} label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
                <Chip label={tabCounts[t]} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }} />
              </Box>
            } />
          ))}
        </Tabs>
        <DataGrid
          rows={filteredUsers}
          columns={columns}
          getRowId={(row) => row._id}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[5, 10, 25]}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', borderBottom: `1px solid ${theme.palette.divider}` },
          }}
        />
      </Card>
    </Box>
  );
}

import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Chip,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Search,
  Block,
  Delete,
  AdminPanelSettings,
  Visibility,
  RestoreFromTrash,
  Close,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { userApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import ConfirmDialog from '../../components/ConfirmDialog';
import PageLoader from '../../components/PageLoader';

export default function UsersPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [adminTarget, setAdminTarget] = useState(null);

  const { register: regSuspend, handleSubmit: handleSuspendSubmit, reset: resetSuspend } = useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userApi.getAll(),
  });

  const users = res?.data?.data?.users || res?.data?.users || [];

  const suspendMutation = useMutation({
    mutationFn: ({ id, data }) => userApi.suspend(id, data),
    onSuccess: () => { queryClient.invalidateQueries(['users']); toast.success('User suspended'); setSuspendOpen(false); resetSuspend(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to suspend user'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => userApi.remove(id),
    onSuccess: () => { queryClient.invalidateQueries(['users']); toast.success('User deleted'); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete user'),
  });

  const adminMutation = useMutation({
    mutationFn: (id) => userApi.assignAdmin(id),
    onSuccess: () => { queryClient.invalidateQueries(['users']); toast.success('User promoted to admin'); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to assign admin'),
  });

  const getUserStatus = (user) => {
    if (user.deleted) return 'deleted';
    if (user.suspendedUntil && new Date(user.suspendedUntil) > new Date()) return 'suspended';
    return 'active';
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = !search ||
        (u.name?.first || '').toLowerCase().includes(search.toLowerCase()) ||
        (u.name?.last || '').toLowerCase().includes(search.toLowerCase()) ||
        (u.userName || '').toLowerCase().includes(search.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || getUserStatus(u) === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const columns = [
    {
      field: 'avatar',
      headerName: '',
      width: 60,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Avatar
          src={params.row.avatar}
          sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: '0.8rem', fontWeight: 700 }}
        >
          {params.row.name?.first?.[0] || params.row.userName?.[0] || '?'}
        </Avatar>
      ),
    },
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      minWidth: 160,
      valueGetter: (value, row) => row.name ? `${row.name.first || ''} ${row.name.last || ''}` : row.userName || 'N/A',
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1,
      minWidth: 200,
    },
    {
      field: 'role',
      headerName: 'Role',
      width: 120,
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      valueGetter: (value, row) => getUserStatus(row),
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'verification',
      headerName: 'Verification',
      width: 130,
      valueGetter: (value, row) => row.identityVerification?.status || 'unverified',
      renderCell: (params) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 180,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="View details">
            <IconButton size="small" onClick={() => { setSelectedUser(params.row); setDetailOpen(true); }}>
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Suspend">
            <IconButton size="small" color="warning" onClick={() => { setSelectedUser(params.row); setSuspendOpen(true); }}>
              <Block fontSize="small" />
            </IconButton>
          </Tooltip>
          {params.row.role !== 'admin' && (
            <Tooltip title="Promote to Admin">
              <IconButton size="small" color="primary" onClick={() => setAdminTarget(params.row)}>
                <AdminPanelSettings fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => setDeleteTarget(params.row)}>
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  if (isLoading) return <PageLoader />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Users</Typography>
          <Typography variant="body2" color="text.secondary">{users.length} total users on platform</Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 5 }}>
              <TextField
                id="user-search"
                fullWidth
                size="small"
                placeholder="Search by name, username, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select value={roleFilter} label="Role" onChange={(e) => setRoleFilter(e.target.value)}>
                  <MenuItem value="all">All Roles</MenuItem>
                  <MenuItem value="user">Customer</MenuItem>
                  <MenuItem value="worker">Worker</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 6, sm: 3.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                  <MenuItem value="deleted">Deleted</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <DataGrid
          rows={filteredUsers}
          columns={columns}
          getRowId={(row) => row._id}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[5, 10, 25, 50]}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
              borderRadius: 0,
            },
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center',
              borderBottom: `1px solid ${theme.palette.divider}`,
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
            },
          }}
        />
      </Card>

      {/* User Detail Modal */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>User Details</Typography>
          <IconButton onClick={() => setDetailOpen(false)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedUser && (
            <Grid container spacing={2}>
              <Grid size={12} sx={{ textAlign: 'center', mb: 1 }}>
                <Avatar
                  src={selectedUser.avatar}
                  sx={{ width: 72, height: 72, mx: 'auto', mb: 1, bgcolor: 'primary.main', fontSize: '1.5rem', fontWeight: 800 }}
                >
                  {selectedUser.name?.first?.[0] || selectedUser.userName?.[0] || '?'}
                </Avatar>
                <Typography variant="h6" fontWeight={700}>
                  {selectedUser.name ? `${selectedUser.name.first} ${selectedUser.name.last}` : selectedUser.userName}
                </Typography>
                <StatusChip status={selectedUser.role} sx={{ mt: 0.5 }} />
              </Grid>
              {[
                ['Email', selectedUser.email],
                ['Username', selectedUser.userName],
                ['Phone', selectedUser.phoneNumber || 'N/A'],
                ['Date of Birth', selectedUser.dateOfBirth || 'N/A'],
                ['Gender', selectedUser.gender === false ? 'Male' : selectedUser.gender === true ? 'Female' : 'N/A'],
                ['SSN', selectedUser.ssn || 'Hidden'],
                ['Address', selectedUser.address ? `${selectedUser.address.government || ''}, ${selectedUser.address.city || ''}, ${selectedUser.address.street || ''}` : 'N/A'],
                ['Rating', selectedUser.rating ? `${selectedUser.rating}/5` : 'N/A'],
                ['Verification', selectedUser.identityVerification?.status || 'Unverified'],
                ['Fail Reason', selectedUser.identityVerification?.failReason || 'N/A'],
                ['Created', selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString() : 'N/A'],
              ].map(([label, value]) => (
                <Grid size={6} key={label}>
                  <Typography variant="caption" color="text.secondary" fontWeight={500}>{label}</Typography>
                  <Typography variant="body2" fontWeight={500}>{value}</Typography>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
      </Dialog>

      {/* Suspend Modal */}
      <Dialog open={suspendOpen} onClose={() => setSuspendOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight={700}>Suspend User</Typography>
        </DialogTitle>
        <form onSubmit={handleSuspendSubmit((data) => suspendMutation.mutate({ id: selectedUser?._id, data }))}>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Suspending: <strong>{selectedUser?.userName || selectedUser?.name?.first}</strong>
            </Typography>
            <TextField
              {...regSuspend('suspendUntil', { required: true })}
              fullWidth
              label="Suspend Until"
              type="date"
              InputLabelProps={{ shrink: true }}
              sx={{ mb: 2 }}
            />
            <TextField
              {...regSuspend('suspensionReason', { required: true })}
              fullWidth
              label="Reason"
              multiline
              rows={3}
              placeholder="Enter the reason for suspension..."
            />
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setSuspendOpen(false)} variant="outlined" color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" color="warning" disabled={suspendMutation.isPending}>
              {suspendMutation.isPending ? 'Suspending...' : 'Suspend User'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget?.userName || deleteTarget?.name?.first}"? This action cannot be undone after 30 days.`}
        confirmText="Delete"
        severity="error"
      />

      {/* Admin Confirm */}
      <ConfirmDialog
        open={!!adminTarget}
        onClose={() => setAdminTarget(null)}
        onConfirm={() => adminMutation.mutate(adminTarget._id)}
        title="Promote to Admin"
        message={`Are you sure you want to promote "${adminTarget?.userName || adminTarget?.name?.first}" to admin? This grants full platform access.`}
        confirmText="Promote"
        severity="warning"
      />
    </Box>
  );
}

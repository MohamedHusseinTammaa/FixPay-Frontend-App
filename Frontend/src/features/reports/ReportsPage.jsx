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
  Stack,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Search,
  Visibility,
  CheckCircle,
  Cancel,
  History,
  Report as ReportIcon,
  Close,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { reportApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import PageLoader from '../../components/PageLoader';
import { format } from 'date-fns';

export default function ReportsPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: () => reportApi.getAll(),
  });

  const reports = res?.data?.data?.reports || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, data }) => reportApi.updateStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports']);
      toast.success('Report status updated');
      setReviewOpen(false);
      setDetailOpen(false);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update report'),
  });

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesSearch = !search ||
        (r.reason || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.description || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.reportedUser?.userName || '').toLowerCase().includes(search.toLowerCase()) ||
        (r.reportedBy?.userName || '').toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const columns = [
    {
      field: 'reportedUser',
      headerName: 'Reported User',
      flex: 1,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: 'error.main' }}>
            {params.value?.userName?.[0]?.toUpperCase()}
          </Avatar>
          <Typography variant="body2" fontWeight={600}>{params.value?.userName}</Typography>
        </Stack>
      )
    },
    {
      field: 'reportedBy',
      headerName: 'Reported By',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2">{params.value?.userName}</Typography>
      )
    },
    { field: 'reason', headerName: 'Reason', flex: 1 },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => <StatusChip status={params.value} />
    },
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 150,
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {params.value ? format(new Date(params.value), 'MMM dd, yyyy') : '-'}
        </Typography>
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      sortable: false,
      renderCell: (params) => (
        <Tooltip title="View Details">
          <IconButton
            size="small"
            color="primary"
            onClick={() => {
              setSelectedReport(params.row);
              setDetailOpen(true);
            }}
          >
            <Visibility fontSize="small" />
          </IconButton>
        </Tooltip>
      )
    }
  ];

  const onReviewSubmit = (data) => {
    updateStatusMutation.mutate({
      id: selectedReport._id,
      data: {
        status: data.status,
        adminNotes: data.adminNotes
      }
    });
  };

  if (isLoading) return <PageLoader />;

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <ReportIcon color="error" fontSize="large" />
            User Reports
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage community safety and resolve user disputes
          </Typography>
        </Box>
      </Box>

      <Card sx={{ mb: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <CardContent sx={{ py: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search by user, reason, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="dismissed">Dismissed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ height: 600, borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <DataGrid
          rows={filteredReports}
          columns={columns}
          getRowId={(row) => row._id}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick
          sx={{ 
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              bgcolor: 'action.hover',
              fontWeight: 700
            }
          }}
        />
      </Card>

      {/* Detail Dialog */}
      <Dialog 
        open={detailOpen} 
        onClose={() => setDetailOpen(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800 }}>
          Report Details
          <IconButton onClick={() => setDetailOpen(false)} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedReport && (
            <Stack spacing={3} sx={{ py: 1 }}>
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Reported User</Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                     <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: 'error.main' }}>
                      {selectedReport.reportedUser?.userName?.[0]?.toUpperCase()}
                    </Avatar>
                    <Typography variant="body1" fontWeight={700}>{selectedReport.reportedUser?.userName}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Reported By</Typography>
                   <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                     <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: 'primary.main' }}>
                      {selectedReport.reportedBy?.userName?.[0]?.toUpperCase()}
                    </Avatar>
                    <Typography variant="body1" fontWeight={600}>{selectedReport.reportedBy?.userName}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Reason</Typography>
                  <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5 }}>{selectedReport.reason}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Description</Typography>
                  <Typography variant="body2" sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 2, mt: 1, whiteSpace: 'pre-wrap' }}>
                    {selectedReport.description}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Current Status</Typography>
                  <Box sx={{ mt: 0.5 }}><StatusChip status={selectedReport.status} /></Box>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>Date Submitted</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{format(new Date(selectedReport.createdAt), 'PPpp')}</Typography>
                </Grid>
              </Grid>

              {selectedReport.status !== 'pending' && (
                <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
                  <Typography variant="subtitle2" fontWeight={800} gutterBottom color="primary">Resolution Information</Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2">
                      <Box component="span" sx={{ fontWeight: 700, color: 'text.secondary', mr: 1 }}>Decision Maker:</Box> 
                      {selectedReport.resolvedBy?.userName || 'System'}
                    </Typography>
                    <Box sx={{ bgcolor: 'success.light', p: 2, borderRadius: 2, opacity: 0.1 }}>
                      <Typography variant="body2" color="success.main" fontWeight={600}>
                        <Box component="span" sx={{ fontWeight: 800, mr: 1 }}>Admin Notes:</Box>
                        {selectedReport.adminNotes || 'No notes provided.'}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5, justifyContent: 'space-between' }}>
          <Button onClick={() => setDetailOpen(false)} color="inherit" sx={{ fontWeight: 700 }}>Close</Button>
          {selectedReport?.status === 'pending' && (
            <Button
              variant="contained"
              onClick={() => setReviewOpen(true)}
              startIcon={<CheckCircle />}
              sx={{ borderRadius: 2, px: 3, fontWeight: 700 }}
            >
              Review & Resolve
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Review Dialog */}
      <Dialog 
        open={reviewOpen} 
        onClose={() => setReviewOpen(false)} 
        maxWidth="xs" 
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Review Decision</DialogTitle>
        <form onSubmit={handleSubmit(onReviewSubmit)}>
          <DialogContent dividers>
            <Stack spacing={3}>
              <FormControl fullWidth required>
                <InputLabel>Final Status</InputLabel>
                <Select {...register('status')} defaultValue="resolved" label="Final Status">
                  <MenuItem value="resolved">Resolved (Accept Report)</MenuItem>
                  <MenuItem value="dismissed">Dismissed (Reject Report)</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Admin Decision Notes"
                required
                placeholder="Explain why you are accepting or rejecting this report..."
                {...register('adminNotes', { required: true })}
                helperText="Provide clear context for other admins."
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setReviewOpen(false)} color="inherit" sx={{ fontWeight: 700 }}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={updateStatusMutation.isLoading}
              sx={{ borderRadius: 2, px: 4, fontWeight: 700 }}
            >
              {updateStatusMutation.isLoading ? 'Processing...' : 'Confirm Decision'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

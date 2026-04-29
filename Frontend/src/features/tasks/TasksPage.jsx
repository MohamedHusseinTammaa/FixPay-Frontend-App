import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Card, CardContent, Tabs, Tab, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  Grid, List, ListItem, ListItemText, Avatar, ListItemAvatar, useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Edit, Delete, Visibility, Close } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { taskApi, offerApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import ConfirmDialog from '../../components/ConfirmDialog';
import PageLoader from '../../components/PageLoader';

const STATUS_TABS = ['all', 'open', 'in-progress', 'completed'];

export default function TasksPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState(0);
  const [editTask, setEditTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [offersDialog, setOffersDialog] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskApi.getAll(),
  });

  const tasks = res?.data?.data?.tasks || res?.data?.tasks || [];

  const { data: offersRes, isLoading: offersLoading } = useQuery({
    queryKey: ['task-offers', offersDialog?._id],
    queryFn: () => taskApi.getOffers(offersDialog._id),
    enabled: !!offersDialog,
  });

  const offers = offersRes?.data?.data?.offers || offersRes?.data?.offers || [];

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => taskApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast.success('Task updated');
      setEditTask(null);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => taskApi.remove(id),
    onSuccess: () => { queryClient.invalidateQueries(['tasks']); toast.success('Task deleted'); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  });

  const filteredTasks = useMemo(() => {
    const status = STATUS_TABS[tab];
    if (status === 'all') return tasks;
    return tasks.filter((t) => t.status === status);
  }, [tasks, tab]);

  const openEdit = (task) => {
    setEditTask(task);
    setValue('title', task.title);
    setValue('description', task.description);
    setValue('budget', task.budget);
    setValue('location', task.location);
  };

  const columns = [
    {
      field: 'title', headerName: 'Title', flex: 1, minWidth: 180,
      renderCell: (p) => (
        <Typography variant="body2" fontWeight={600} noWrap>{p.value || 'Untitled'}</Typography>
      ),
    },
    {
      field: 'budget', headerName: 'Budget', width: 110,
      renderCell: (p) => <Typography variant="body2" fontWeight={600}>${p.value?.toLocaleString() || 0}</Typography>,
    },
    {
      field: 'status', headerName: 'Status', width: 130,
      renderCell: (p) => <StatusChip status={p.value} />,
    },
    { field: 'location', headerName: 'Location', flex: 1, minWidth: 140 },
    {
      field: 'createdAt', headerName: 'Created', width: 120,
      valueFormatter: (value) => value ? new Date(value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'actions', headerName: 'Actions', width: 160, sortable: false,
      renderCell: (p) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="View Offers">
            <IconButton size="small" color="primary" onClick={() => setOffersDialog(p.row)}>
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => openEdit(p.row)}>
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={() => setDeleteTarget(p.row)}>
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
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Tasks</Typography>
        <Typography variant="body2" color="text.secondary">{tasks.length} total tasks on platform</Typography>
      </Box>

      <Card>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ borderBottom: `1px solid ${theme.palette.divider}`, px: 2, '& .MuiTab-root': { fontWeight: 600, textTransform: 'none' } }}
        >
          {STATUS_TABS.map((t) => (
            <Tab key={t} label={t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')} />
          ))}
        </Tabs>
        <DataGrid
          rows={filteredTasks}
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

      {/* Edit Task Dialog */}
      <Dialog open={!!editTask} onClose={() => setEditTask(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Edit Task</Typography>
          <IconButton onClick={() => setEditTask(null)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit((data) => updateMutation.mutate({ id: editTask._id, data }))}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid size={12}>
                <TextField {...register('title')} fullWidth label="Title" />
              </Grid>
              <Grid size={12}>
                <TextField {...register('description')} fullWidth label="Description" multiline rows={3} />
              </Grid>
              <Grid size={6}>
                <TextField {...register('budget', { valueAsNumber: true })} fullWidth label="Budget ($)" type="number" />
              </Grid>
              <Grid size={6}>
                <TextField {...register('location')} fullWidth label="Location" />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setEditTask(null)} variant="outlined" color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Offers Dialog */}
      <Dialog open={!!offersDialog} onClose={() => setOffersDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Offers for "{offersDialog?.title}"</Typography>
          <IconButton onClick={() => setOffersDialog(null)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {offersLoading ? (
            <PageLoader message="Loading offers..." />
          ) : offers.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" py={3}>No offers submitted yet.</Typography>
          ) : (
            <List disablePadding>
              {offers.map((o) => (
                <ListItem key={o._id} sx={{ borderBottom: `1px solid ${theme.palette.divider}`, py: 1.5 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>
                      {o.workerId?.name?.first?.[0] || 'W'}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography fontWeight={600}>${o.price}</Typography>
                        <StatusChip status={o.status} />
                      </Box>
                    }
                    secondary={o.message}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        severity="error"
      />
    </Box>
  );
}

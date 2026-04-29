import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Chip, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
  MenuItem, Select, FormControl, InputLabel, Grid, useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Edit, Chat, Close } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ticketApi, messageApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import PageLoader from '../../components/PageLoader';

export default function TicketsPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const [editTicket, setEditTicket] = useState(null);
  const [chatDialog, setChatDialog] = useState(null);

  const { control, handleSubmit, reset, setValue } = useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketApi.getAll(),
  });

  const tickets = res?.data?.data?.tickets || res?.data?.tickets || [];

  const { data: chatRes, isLoading: chatLoading } = useQuery({
    queryKey: ['chat-logs', chatDialog?.userId],
    queryFn: () => messageApi.getHistory(chatDialog.userId),
    enabled: !!chatDialog?.userId,
  });

  const chatMessages = chatRes?.data?.data?.messages || chatRes?.data?.messages || [];

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => ticketApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      toast.success('Ticket updated');
      setEditTicket(null);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update ticket'),
  });

  const openEdit = (ticket) => {
    setEditTicket(ticket);
    setValue('status', ticket.status || 'pending');
    setValue('adminNote', ticket.adminNote || '');
  };

  const columns = [
    {
      field: '_id', headerName: 'Ticket ID', width: 200,
      renderCell: (p) => <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">{p.value}</Typography>,
    },
    {
      field: 'subject', headerName: 'Subject', flex: 1, minWidth: 200,
      renderCell: (p) => <Typography variant="body2" fontWeight={600}>{p.value || 'No subject'}</Typography>,
    },
    {
      field: 'user', headerName: 'Reported By', width: 150,
      valueGetter: (v, row) => row.user?.userName || row.userName || 'Unknown',
    },
    {
      field: 'status', headerName: 'Status', width: 140,
      renderCell: (p) => <StatusChip status={p.value || 'pending'} />,
    },
    {
      field: 'priority', headerName: 'Priority', width: 110,
      renderCell: (p) => {
        const colors = { high: 'error', medium: 'warning', low: 'info' };
        return <Chip label={p.value || 'medium'} color={colors[p.value] || 'default'} size="small" variant="outlined" sx={{ fontWeight: 600 }} />;
      },
    },
    {
      field: 'createdAt', headerName: 'Created', width: 130,
      valueFormatter: (value) => value ? new Date(value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'actions', headerName: 'Actions', width: 120, sortable: false,
      renderCell: (p) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Update Status">
            <IconButton size="small" onClick={() => openEdit(p.row)}>
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="View Chat Logs">
            <IconButton size="small" color="primary" onClick={() => setChatDialog(p.row)}>
              <Chat fontSize="small" />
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
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Support Tickets</Typography>
        <Typography variant="body2" color="text.secondary">Manage disputes and user support requests</Typography>
      </Box>

      <Card>
        <DataGrid
          rows={tickets}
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

      {/* Edit Ticket Dialog */}
      <Dialog open={!!editTicket} onClose={() => setEditTicket(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Update Ticket</Typography>
          <IconButton onClick={() => setEditTicket(null)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit((data) => updateMutation.mutate({ id: editTicket._id, data }))}>
          <DialogContent>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Status</InputLabel>
                  <Select {...field} label="Status">
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="investigating">Investigating</MenuItem>
                    <MenuItem value="resolved">Resolved</MenuItem>
                    <MenuItem value="escalated">Escalated</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="adminNote"
              control={control}
              render={({ field }) => (
                <TextField {...field} fullWidth label="Admin Note" multiline rows={3} placeholder="Add an internal note..." />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setEditTicket(null)} variant="outlined" color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update Ticket'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Chat Logs Dialog */}
      <Dialog open={!!chatDialog} onClose={() => setChatDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Chat Logs</Typography>
          <IconButton onClick={() => setChatDialog(null)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {chatLoading ? (
            <PageLoader message="Loading messages..." />
          ) : chatMessages.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" py={3}>No chat messages found for this ticket.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {chatMessages.map((msg, i) => (
                <Box
                  key={msg._id || i}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                    borderLeft: `3px solid ${theme.palette.primary.main}`,
                  }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {msg.senderId?.userName || 'User'} • {new Date(msg.createdAt).toLocaleString()}
                  </Typography>
                  <Typography variant="body2">{msg.content}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem,
  ListItemText, ListItemAvatar, Avatar, Chip, IconButton, useTheme,
} from '@mui/material';
import { Add, Close, Category as CategoryIcon, People } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { categoryApi } from '../../api/services';
import PageLoader from '../../components/PageLoader';

export default function CategoriesPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [workersDialog, setWorkersDialog] = useState(null);

  const { register, handleSubmit, reset } = useForm();

  const { data: res, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getAll(),
  });

  const categories = res?.data?.data?.categories || res?.data?.categories || [];

  const { data: workersRes, isLoading: workersLoading } = useQuery({
    queryKey: ['category-workers', workersDialog?._id],
    queryFn: () => categoryApi.getWorkers(workersDialog._id),
    enabled: !!workersDialog,
  });

  const workers = workersRes?.data?.data?.workers || workersRes?.data?.workers || [];

  const createMutation = useMutation({
    mutationFn: (data) => categoryApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['categories']);
      toast.success('Category created');
      setCreateOpen(false);
      reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create category'),
  });

  if (isLoading) return <PageLoader />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Categories</Typography>
          <Typography variant="body2" color="text.secondary">{categories.length} service categories</Typography>
        </Box>
        <Button
          id="create-category-btn"
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateOpen(true)}
          sx={{
            background: 'linear-gradient(135deg, #385e48 0%, #5b8069 100%)',
            '&:hover': { background: 'linear-gradient(135deg, #1f3c2b 0%, #385e48 100%)' },
          }}
        >
          New Category
        </Button>
      </Box>

      <Grid container spacing={3}>
        {categories.map((cat) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={cat._id}>
            <Card
              sx={{
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 12px 40px rgba(0,0,0,0.5)'
                    : '0 12px 40px rgba(0,0,0,0.1)',
                },
              }}
              onClick={() => setWorkersDialog(cat)}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 48,
                      height: 48,
                      background: 'linear-gradient(135deg, #385e48 0%, #5b8069 100%)',
                    }}
                  >
                    <CategoryIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={700}>{cat.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Created {new Date(cat.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                </Box>
                <Button
                  size="small"
                  startIcon={<People />}
                  sx={{ fontWeight: 600 }}
                >
                  View Workers
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {categories.length === 0 && (
          <Grid size={12}>
            <Card>
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <CategoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                <Typography variant="h6" color="text.secondary">No categories yet</Typography>
                <Typography variant="body2" color="text.secondary">Create your first service category to get started.</Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Create Category Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Create Category</Typography>
          <IconButton onClick={() => setCreateOpen(false)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))}>
          <DialogContent>
            <TextField
              {...register('name', { required: true, minLength: 2 })}
              fullWidth
              label="Category Name"
              placeholder="e.g. Plumbing, Electrical, Cleaning..."
              autoFocus
            />
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setCreateOpen(false)} variant="outlined" color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Workers Dialog */}
      <Dialog open={!!workersDialog} onClose={() => setWorkersDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={700}>Workers in "{workersDialog?.name}"</Typography>
          <IconButton onClick={() => setWorkersDialog(null)} size="small"><Close fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {workersLoading ? (
            <PageLoader message="Loading workers..." />
          ) : workers.length === 0 ? (
            <Typography color="text.secondary" textAlign="center" py={3}>No workers in this category yet.</Typography>
          ) : (
            <List disablePadding>
              {workers.map((w) => (
                <ListItem key={w._id} sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                  <ListItemAvatar>
                    <Avatar src={w.avatar} sx={{ bgcolor: 'primary.main', fontWeight: 700 }}>
                      {w.name?.first?.[0] || w.userName?.[0] || '?'}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={w.name ? `${w.name.first} ${w.name.last}` : w.userName}
                    secondary={w.email}
                  />
                  <Chip label={`★ ${w.rating || 5}`} size="small" color="primary" variant="outlined" />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

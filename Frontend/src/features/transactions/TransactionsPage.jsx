import React, { useState } from 'react';
import {
  Box, Typography, Card, Chip, IconButton, Tooltip, Button, useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Undo } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { transactionApi } from '../../api/services';
import StatusChip from '../../components/StatusChip';
import ConfirmDialog from '../../components/ConfirmDialog';
import PageLoader from '../../components/PageLoader';

export default function TransactionsPage() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [refundTarget, setRefundTarget] = useState(null);

  const { data: res, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => transactionApi.getAll(),
  });

  const transactions = res?.data?.data?.transactions || res?.data?.transactions || [];

  const refundMutation = useMutation({
    mutationFn: (id) => transactionApi.refund(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['transactions']);
      toast.success('Refund issued');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Refund failed'),
  });

  const columns = [
    { field: '_id', headerName: 'Transaction ID', width: 220, renderCell: (p) => (
      <Typography variant="body2" fontFamily="monospace" fontSize="0.75rem">{p.value}</Typography>
    )},
    {
      field: 'amount', headerName: 'Amount', width: 120,
      renderCell: (p) => <Typography variant="body2" fontWeight={700}>${p.value?.toLocaleString() || 0}</Typography>,
    },
    {
      field: 'platformFee', headerName: 'Platform Fee', width: 120,
      renderCell: (p) => <Typography variant="body2" color="text.secondary">${p.value?.toLocaleString() || 0}</Typography>,
    },
    {
      field: 'status', headerName: 'Status', width: 130,
      renderCell: (p) => <StatusChip status={p.value || 'paid'} />,
    },
    {
      field: 'payer', headerName: 'From', flex: 1, minWidth: 140,
      valueGetter: (v, row) => row.payer?.userName || row.payer?.name?.first || 'N/A',
    },
    {
      field: 'payee', headerName: 'To', flex: 1, minWidth: 140,
      valueGetter: (v, row) => row.payee?.userName || row.payee?.name?.first || 'N/A',
    },
    {
      field: 'createdAt', headerName: 'Date', width: 130,
      valueFormatter: (value) => value ? new Date(value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'actions', headerName: 'Actions', width: 100, sortable: false,
      renderCell: (p) => (
        p.row.status !== 'refunded' ? (
          <Tooltip title="Issue Refund">
            <IconButton size="small" color="warning" onClick={() => setRefundTarget(p.row)}>
              <Undo fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : null
      ),
    },
  ];

  if (isLoading) return <PageLoader />;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Transactions</Typography>
        <Typography variant="body2" color="text.secondary">
          {transactions.length} total transactions — Platform revenue tracking
        </Typography>
      </Box>

      <Card>
        <DataGrid
          rows={transactions}
          columns={columns}
          getRowId={(row) => row._id}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          pageSizeOptions={[5, 10, 25, 50]}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', borderBottom: `1px solid ${theme.palette.divider}` },
          }}
        />
      </Card>

      <ConfirmDialog
        open={!!refundTarget}
        onClose={() => setRefundTarget(null)}
        onConfirm={() => refundMutation.mutate(refundTarget._id)}
        title="Issue Refund"
        message={`Issue a full refund of $${refundTarget?.amount?.toLocaleString() || 0}? This cannot be undone.`}
        confirmText="Issue Refund"
        severity="warning"
      />
    </Box>
  );
}

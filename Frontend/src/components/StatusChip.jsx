import React from 'react';
import { Chip } from '@mui/material';

const STATUS_CONFIG = {
  // Verification statuses
  verified: { label: 'Verified', color: 'success' },
  pending: { label: 'Pending', color: 'warning' },
  unverified: { label: 'Unverified', color: 'default' },
  failed: { label: 'Failed', color: 'error' },

  // Task statuses
  open: { label: 'Open', color: 'info' },
  'in-progress': { label: 'In Progress', color: 'warning' },
  completed: { label: 'Completed', color: 'success' },
  cancelled: { label: 'Cancelled', color: 'error' },

  // User statuses
  active: { label: 'Active', color: 'success' },
  suspended: { label: 'Suspended', color: 'error' },
  banned: { label: 'Banned', color: 'error' },

  // Offer statuses
  accepted: { label: 'Accepted', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
  countered: { label: 'Countered', color: 'warning' },

  // Ticket statuses
  resolved: { label: 'Resolved', color: 'success' },
  dismissed: { label: 'Dismissed', color: 'default' },
  investigating: { label: 'Investigating', color: 'warning' },
  escalated: { label: 'Escalated', color: 'error' },

  // Transaction statuses
  paid: { label: 'Paid', color: 'success' },
  refunded: { label: 'Refunded', color: 'warning' },

  // Roles
  admin: { label: 'Admin', color: 'secondary' },
  user: { label: 'Customer', color: 'info' },
  worker: { label: 'Worker', color: 'primary' },
};

export default function StatusChip({ status, size = 'small', sx, ...props }) {
  const config = STATUS_CONFIG[status?.toLowerCase()] || {
    label: status || 'Unknown',
    color: 'default',
  };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant="outlined"
      sx={{
        fontWeight: 600,
        borderRadius: 2,
        ...sx,
      }}
      {...props}
    />
  );
}

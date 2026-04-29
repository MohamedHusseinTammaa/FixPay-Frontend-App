import React from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  useTheme,
} from '@mui/material';
import {
  People,
  Assignment,
  AttachMoney,
  VerifiedUser,
  TrendingUp,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { userApi, taskApi, transactionApi } from '../../api/services';
import KpiCard from '../../components/KpiCard';
import StatusChip from '../../components/StatusChip';
import PageLoader from '../../components/PageLoader';

// Mock data generators for charts (will be replaced by real API data)
const generateGrowthData = (users) => {
  const data = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const baseCount = Math.max(1, Math.floor((users?.length || 50) / 30));
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      users: baseCount + Math.floor(Math.random() * 5),
    });
  }
  return data;
};

const PIE_COLORS = ['#385e48', '#5b8069', '#10B981', '#F59E0B'];

export default function DashboardPage() {
  const theme = useTheme();

  const { data: usersRes, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userApi.getAll(),
  });

  const { data: tasksRes, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => taskApi.getAll(),
  });

  const users = usersRes?.data?.data?.users || usersRes?.data?.users || [];
  const tasks = tasksRes?.data?.data?.tasks || tasksRes?.data?.tasks || [];

  if (usersLoading && tasksLoading) return <PageLoader />;

  const totalUsers = users.length;
  const workers = users.filter((u) => u.role === 'worker');
  const customers = users.filter((u) => u.role === 'user');
  const admins = users.filter((u) => u.role === 'admin');
  const pendingVerification = users.filter((u) => u.identityVerification?.status === 'pending');
  const suspendedUsers = users.filter((u) => u.suspendedUntil && new Date(u.suspendedUntil) > new Date());
  const activeTasks = tasks.filter((t) => t.status === 'open' || t.status === 'in-progress');
  const totalBudget = tasks.reduce((sum, t) => sum + (t.budget || 0), 0);

  const growthData = generateGrowthData(users);
  const rolePieData = [
    { name: 'Workers', value: workers.length || 1 },
    { name: 'Customers', value: customers.length || 1 },
    { name: 'Admins', value: admins.length || 1 },
  ];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
          Dashboard
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Welcome back — here's what's happening on FixPay today
        </Typography>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Total Users"
            value={totalUsers.toLocaleString()}
            change={12}
            changeLabel="vs last month"
            icon={<People />}
            gradient="linear-gradient(135deg, rgba(56,94,72,0.15) 0%, rgba(56,94,72,0.05) 100%)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Active Tasks"
            value={activeTasks.length.toLocaleString()}
            change={8}
            changeLabel="vs last week"
            icon={<Assignment />}
            gradient="linear-gradient(135deg, rgba(255,107,157,0.15) 0%, rgba(255,107,157,0.05) 100%)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Total Budget Volume"
            value={`$${totalBudget.toLocaleString()}`}
            change={23}
            changeLabel="growth"
            icon={<AttachMoney />}
            gradient="linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.05) 100%)"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard
            title="Pending Verification"
            value={pendingVerification.length}
            icon={<VerifiedUser />}
            gradient="linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(245,158,11,0.05) 100%)"
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* User Growth Chart */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>User Growth</Typography>
                  <Typography variant="caption" color="text.secondary">New registrations — last 30 days</Typography>
                </Box>
                <Chip icon={<TrendingUp sx={{ fontSize: 16 }} />} label="+12%" color="success" size="small" />
              </Box>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={growthData}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#385e48" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#385e48" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.palette.divider}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false}
                    tickLine={false}
                    interval={4}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 12,
                      fontSize: 13,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#385e48"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorUsers)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Role Distribution Pie */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>User Breakdown</Typography>
              <Typography variant="caption" color="text.secondary">Worker vs Customer ratio</Typography>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={rolePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {rolePieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span style={{ color: theme.palette.text.secondary, fontSize: 12, fontWeight: 500 }}>
                        {value}
                      </span>
                    )}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 12,
                      fontSize: 13,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Verification Queue + Recent Suspensions */}
      <Grid container spacing={3}>
        {/* Pending Verification Queue */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Verification Queue</Typography>
                <Chip label={`${pendingVerification.length} pending`} color="warning" size="small" />
              </Box>
              {pendingVerification.length === 0 ? (
                <Typography color="text.secondary" variant="body2" sx={{ py: 3, textAlign: 'center' }}>
                  No pending verifications 🎉
                </Typography>
              ) : (
                <List disablePadding>
                  {pendingVerification.slice(0, 5).map((user) => (
                    <ListItem key={user._id} disablePadding sx={{ mb: 1 }}>
                      <ListItemAvatar>
                        <Avatar
                          src={user.avatar}
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: 'warning.main',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                          }}
                        >
                          {user.name?.first?.[0] || user.userName?.[0] || '?'}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" fontWeight={600}>
                            {user.name ? `${user.name.first} ${user.name.last}` : user.userName}
                          </Typography>
                        }
                        secondary={user.email}
                      />
                      <StatusChip status="pending" />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Suspended Users */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Suspended Users</Typography>
                <Chip label={`${suspendedUsers.length} active`} color="error" size="small" />
              </Box>
              {suspendedUsers.length === 0 ? (
                <Typography color="text.secondary" variant="body2" sx={{ py: 3, textAlign: 'center' }}>
                  No currently suspended users
                </Typography>
              ) : (
                <List disablePadding>
                  {suspendedUsers.slice(0, 5).map((user) => (
                    <ListItem key={user._id} disablePadding sx={{ mb: 1 }}>
                      <ListItemAvatar>
                        <Avatar
                          src={user.avatar}
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: 'error.main',
                            fontSize: '0.875rem',
                            fontWeight: 700,
                          }}
                        >
                          {user.name?.first?.[0] || user.userName?.[0] || '?'}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="body2" fontWeight={600}>
                            {user.name ? `${user.name.first} ${user.name.last}` : user.userName}
                          </Typography>
                        }
                        secondary={`Reason: ${user.suspensionReason || 'N/A'}`}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Until {new Date(user.suspendedUntil).toLocaleDateString()}
                      </Typography>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

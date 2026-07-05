import { useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { FileText, CheckCircle, XCircle, Clock, Brain, Archive, DollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@context/AuthContext';
import { claimsService } from '@services/claims.service';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS, QUERY_KEYS } from '@constants/index';
import { formatCurrency } from '@utils/index';
import type { Claim, ClaimStatus, ClaimType } from '@/types';

// Statuses that count as "pending" (awaiting a final decision)
const PENDING_STATUSES: ClaimStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'AI_REVIEW_IN_PROGRESS',
  'AI_REVIEW_COMPLETED',
];

const TYPE_COLORS: Record<ClaimType, string> = {
  HEALTH: '#0F4C81',
  VEHICLE: '#0EA5A4',
  PROPERTY: '#2E7D32',
  LIFE: '#ED6C02',
  TRAVEL: '#9333EA',
  BUSINESS: '#D32F2F',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diffMs = Date.now() - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString();
}

function activityChipColor(
  status: ClaimStatus,
): 'success' | 'error' | 'info' | 'warning' | 'default' | 'primary' | 'secondary' {
  switch (status) {
    case 'APPROVED':
      return 'success';
    case 'REJECTED':
      return 'error';
    case 'AI_REVIEW_IN_PROGRESS':
    case 'AI_REVIEW_COMPLETED':
      return 'secondary';
    case 'UNDER_REVIEW':
      return 'warning';
    case 'SUBMITTED':
      return 'primary';
    default:
      return 'default';
  }
}

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

function StatCard({ label, value, icon, color, subtitle }: StatCardProps) {
  return (
    <Card>
      <CardContent sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, p: 3 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: `${color}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, lineHeight: 1 }}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {label}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.disabled">
              {subtitle}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: [QUERY_KEYS.DASHBOARD_STATS],
    queryFn: async () => {
      // Pull all claims and derive every dashboard metric client-side; there is
      // no dedicated stats endpoint, so the claims collection is the source of truth.
      const page = await claimsService.getAll({ page: 0, size: 1000 });
      return page.content;
    },
  });

  const claims: Claim[] = useMemo(() => data ?? [], [data]);

  const stats = useMemo(() => {
    const total = claims.length;
    const approved = claims.filter((c) => c.status === 'APPROVED').length;
    const rejected = claims.filter((c) => c.status === 'REJECTED').length;
    const pending = claims.filter((c) => PENDING_STATUSES.includes(c.status)).length;
    const aiQueue = claims.filter((c) => c.status === 'AI_REVIEW_IN_PROGRESS').length;
    const closed = claims.filter((c) => c.status === 'CLOSED').length;
    const totalValue = claims.reduce((sum, c) => sum + (c.claimAmount ?? 0), 0);
    return { total, approved, rejected, pending, aiQueue, closed, totalValue };
  }, [claims]);

  const statusBarData = useMemo(() => {
    const counts = new Map<ClaimStatus, number>();
    for (const c of claims) counts.set(c.status, (counts.get(c.status) ?? 0) + 1);
    return (Object.keys(CLAIM_STATUS_LABELS) as ClaimStatus[])
      .map((status) => ({ status: CLAIM_STATUS_LABELS[status], count: counts.get(status) ?? 0 }))
      .filter((d) => d.count > 0);
  }, [claims]);

  const pieData = useMemo(() => {
    const counts = new Map<ClaimType, number>();
    for (const c of claims) counts.set(c.claimType, (counts.get(c.claimType) ?? 0) + 1);
    return (Object.keys(CLAIM_TYPE_LABELS) as ClaimType[])
      .map((type) => ({
        name: CLAIM_TYPE_LABELS[type],
        value: counts.get(type) ?? 0,
        color: TYPE_COLORS[type],
      }))
      .filter((d) => d.value > 0);
  }, [claims]);

  const monthlyTrend = useMemo(() => {
    const year = new Date().getFullYear();
    const counts = new Array(12).fill(0);
    for (const c of claims) {
      const d = new Date(c.createdAt);
      if (d.getFullYear() === year) counts[d.getMonth()] += 1;
    }
    return MONTHS.map((month, i) => ({ month, claims: counts[i] }));
  }, [claims]);

  const recentActivity = useMemo(() => {
    return [...claims]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6);
  }, [claims]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  const hasClaims = claims.length > 0;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Page header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" color="text.primary" sx={{ fontWeight: 700 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back, {user?.firstName ?? 'User'}
        </Typography>
      </Box>

      {isError && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography color="error">
              Could not load claims data. Please try again later.
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Stat cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Total Claims"
            value={stats.total}
            icon={<FileText size={22} />}
            color="#0F4C81"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Approved"
            value={stats.approved}
            icon={<CheckCircle size={22} />}
            color="#2E7D32"
            subtitle={
              stats.total > 0
                ? `${Math.round((stats.approved / stats.total) * 100)}% approval rate`
                : undefined
            }
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Rejected"
            value={stats.rejected}
            icon={<XCircle size={22} />}
            color="#D32F2F"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={<Clock size={22} />}
            color="#ED6C02"
          />
        </Grid>
      </Grid>

      {!hasClaims && !isError && (
        <Card>
          <CardContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 8,
              textAlign: 'center',
            }}
          >
            <FileText size={56} color="#94A3B8" style={{ marginBottom: 16 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No claims yet
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Create your first claim to start seeing statistics and activity here.
            </Typography>
          </CardContent>
        </Card>
      )}

      {hasClaims && (
        <>
          {/* Row 2: Bar chart + Recent activity */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Claims by status bar chart */}
            <Grid size={{ xs: 12, lg: 7 }}>
              <Card sx={{ height: '100%' }}>
                <CardHeader
                  title="Claims by Status"
                  subheader="Current distribution across all claim statuses"
                />
                <Divider />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={statusBarData}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="status"
                        tick={{ fontSize: 11, fill: '#5A6778' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#5A6778' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                      />
                      <Bar dataKey="count" fill="#0F4C81" radius={[4, 4, 0, 0]} name="Claims" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Recent activity */}
            <Grid size={{ xs: 12, lg: 5 }}>
              <Card sx={{ height: '100%' }}>
                <CardHeader title="Recent Activity" subheader="Latest claim updates" />
                <Divider />
                <List dense disablePadding>
                  {recentActivity.map((claim, idx) => (
                    <Box key={claim.id}>
                      <ListItem sx={{ px: 3, py: 1.5 }}>
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                flexWrap: 'wrap',
                              }}
                            >
                              <Chip
                                label={CLAIM_STATUS_LABELS[claim.status]}
                                color={activityChipColor(claim.status)}
                                size="small"
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                              <Typography variant="body2" sx={{ flex: 1 }}>
                                {claim.policyNumber} · {claim.claimantName}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Typography variant="caption" color="text.disabled">
                              {relativeTime(claim.updatedAt)}
                            </Typography>
                          }
                        />
                      </ListItem>
                      {idx < recentActivity.length - 1 && <Divider sx={{ mx: 3 }} />}
                    </Box>
                  ))}
                </List>
              </Card>
            </Grid>
          </Grid>

          {/* Row 3: Pie chart + Monthly trend + supplementary stats */}
          <Grid container spacing={3}>
            {/* Claims by type pie chart */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Card>
                <CardHeader title="Claims by Type" subheader="Breakdown by insurance category" />
                <Divider />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="45%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [value ?? 0, 'Claims']}
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                      />
                      <Legend
                        formatter={(value) => (
                          <Typography component="span" variant="caption" color="text.secondary">
                            {value}
                          </Typography>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Monthly trend bar chart */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%' }}>
                <CardHeader
                  title="Monthly Trend"
                  subheader={`Claims submitted per month (${new Date().getFullYear()})`}
                />
                <Divider />
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={monthlyTrend}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="month"
                        tick={{ fontSize: 11, fill: '#5A6778' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#5A6778' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        }}
                      />
                      <Bar dataKey="claims" fill="#0EA5A4" radius={[4, 4, 0, 0]} name="Claims" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Supplementary stats */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
                <Card sx={{ flex: 1 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <Brain size={20} color="#0EA5A4" />
                      <Typography variant="h6">AI Queue</Typography>
                    </Box>
                    <Typography variant="h2" color="secondary.main" sx={{ fontWeight: 700 }}>
                      {stats.aiQueue}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Claims in AI review
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <DollarSign size={20} color="#0F4C81" />
                      <Typography variant="h6">Total Value</Typography>
                    </Box>
                    <Typography variant="h5" color="primary.main" sx={{ fontWeight: 700 }}>
                      {formatCurrency(stats.totalValue)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Across all claims
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <Archive size={20} color="#ED6C02" />
                      <Typography variant="h6">Closed</Typography>
                    </Box>
                    <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                      {stats.closed}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Closed claims
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}

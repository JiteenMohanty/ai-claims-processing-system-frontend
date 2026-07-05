import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Brain, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { ENDPOINTS } from '../api/endpoints';
import { claimsService } from '../services/claims.service';
import { CLAIM_STATUS_LABELS, CLAIM_TYPE_LABELS } from '../constants';
import type { AiAnalysisResult, Claim } from '../types';

interface ClaimWithAnalysis {
  claim: Claim;
  analysis: AiAnalysisResult | null;
}

function riskColor(score: number): 'success' | 'warning' | 'error' {
  if (score < 30) return 'success';
  if (score < 60) return 'warning';
  return 'error';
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
            {value}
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

export function AiProcessingPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['ai-processing-overview'],
    queryFn: async (): Promise<ClaimWithAnalysis[]> => {
      const page = await claimsService.getAll({ page: 0, size: 1000 });
      return Promise.all(
        page.content.map(async (claim) => {
          const analysis = await axiosInstance
            .get<AiAnalysisResult>(ENDPOINTS.AI_ANALYSIS.GET_BY_CLAIM(claim.id))
            .then((r) => r.data)
            .catch(() => null);
          return { claim, analysis };
        }),
      );
    },
  });

  const rows = useMemo(() => data ?? [], [data]);

  const stats = useMemo(() => {
    const analyzed = rows.filter((r) => r.analysis !== null);
    const scores = analyzed.map((r) => r.analysis!.riskScore);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const highRisk = analyzed.filter((r) => r.analysis!.riskScore >= 60).length;
    return { total: rows.length, analyzed: analyzed.length, avg, highRisk };
  }, [rows]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          AI Processing
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Automated risk assessment and fraud analysis for every claim
        </Typography>
      </Box>

      {/* Summary cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Claims Analyzed"
            value={`${stats.analyzed}/${stats.total}`}
            icon={<Brain size={22} />}
            color="#0EA5A4"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Average Risk Score"
            value={stats.avg}
            icon={<Activity size={22} />}
            color="#0F4C81"
            subtitle="0 = low · 100 = high"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="High Risk"
            value={stats.highRisk}
            icon={<AlertTriangle size={22} />}
            color="#D32F2F"
            subtitle="score ≥ 60"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            label="Low Risk"
            value={stats.analyzed - stats.highRisk}
            icon={<ShieldCheck size={22} />}
            color="#2E7D32"
          />
        </Grid>
      </Grid>

      {/* Analysis table */}
      <Card>
        <CardHeader
          title="Claim Analysis Results"
          subheader="AI-generated risk score and recommendation per claim"
        />
        <Divider />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Policy #</TableCell>
                <TableCell>Claimant</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Risk Score</TableCell>
                <TableCell>Recommendation</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
              {isError && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography color="error">Failed to load AI analysis data.</Typography>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && !isError && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <Typography color="text.secondary">
                      No claims yet — create a claim to see AI analysis here.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rows.map(({ claim, analysis }) => (
                <TableRow
                  key={claim.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/claims/${claim.id}`)}
                >
                  <TableCell>
                    <Typography variant="body2" color="primary.main" sx={{ fontWeight: 600 }}>
                      {claim.policyNumber}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{claim.claimantName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{CLAIM_TYPE_LABELS[claim.claimType]}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{CLAIM_STATUS_LABELS[claim.status]}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    {analysis ? (
                      <Chip
                        label={`${analysis.riskScore}/100`}
                        color={riskColor(analysis.riskScore)}
                        size="small"
                        variant="outlined"
                      />
                    ) : (
                      <Chip label="Pending" size="small" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {analysis ? analysis.recommendedAction : '—'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

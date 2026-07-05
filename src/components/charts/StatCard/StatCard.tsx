import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
  trend?: { value: number; label: string };
  loading?: boolean;
}

export function StatCard({
  title,
  value,
  icon,
  color = '#0F4C81',
  trend,
  loading = false,
}: StatCardProps) {
  const trendPositive = trend && trend.value >= 0;

  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}
            >
              {title}
            </Typography>

            <Box sx={{ mt: 1 }}>
              {loading ? (
                <Skeleton variant="text" width={80} height={40} />
              ) : (
                <Typography variant="h4" color="text.primary" sx={{ fontWeight: 700 }} noWrap>
                  {value}
                </Typography>
              )}
            </Box>

            {trend && !loading && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 0.5,
                  mt: 1,
                }}
              >
                {trendPositive ? (
                  <TrendingUp size={14} color="#2E7D32" />
                ) : (
                  <TrendingDown size={14} color="#D32F2F" />
                )}
                <Typography
                  variant="caption"
                  color={trendPositive ? 'success.main' : 'error.main'}
                  sx={{ fontWeight: 600 }}
                >
                  {trendPositive ? '+' : ''}
                  {trend.value}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {trend.label}
                </Typography>
              </Box>
            )}

            {trend && loading && <Skeleton variant="text" width={100} height={18} sx={{ mt: 1 }} />}
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              backgroundColor: `${color}1A`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color,
              '& svg': { width: 24, height: 24 },
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

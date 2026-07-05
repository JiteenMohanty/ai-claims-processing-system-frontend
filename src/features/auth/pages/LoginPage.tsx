import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Eye, EyeOff, Shield } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants/index';
import { getApiErrorMessage } from '@utils/index';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsPending(true);
    try {
      await login(values);
      navigate(ROUTES.DASHBOARD);
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Login failed. Please check your credentials.'));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      {/* Left panel — hidden on mobile */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          flex: 1,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          p: 6,
          gap: 3,
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Shield size={40} />
        </Box>
        <Typography variant="h3" color="inherit" sx={{ fontWeight: 700, textAlign: 'center' }}>
          AI Claims Processing Platform
        </Typography>
        <Typography
          variant="body1"
          color="inherit"
          sx={{ opacity: 0.85, maxWidth: 360, textAlign: 'center' }}
        >
          Streamline insurance claims with intelligent AI-powered analysis, automated fraud
          detection, and real-time processing.
        </Typography>
        <Box sx={{ display: 'flex', gap: 4, mt: 2 }}>
          {[
            { label: '99.9%', sub: 'Uptime' },
            { label: '< 2s', sub: 'AI Analysis' },
            { label: '40%', sub: 'Faster Processing' },
          ].map(({ label, sub }) => (
            <Box key={sub} sx={{ textAlign: 'center' }}>
              <Typography variant="h5" color="inherit" sx={{ fontWeight: 700 }}>
                {label}
              </Typography>
              <Typography variant="caption" color="inherit" sx={{ opacity: 0.75 }}>
                {sub}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Right panel — login form */}
      <Box
        sx={{
          flex: { xs: 1, md: '0 0 480px' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2, sm: 4 },
          bgcolor: 'background.paper',
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          {/* Mobile-only logo */}
          <Box
            sx={{
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              gap: 1.5,
              mb: 4,
            }}
          >
            <Shield size={28} color="#0F4C81" />
            <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
              AI Claims Platform
            </Typography>
          </Box>

          <Typography variant="h4" color="text.primary" gutterBottom sx={{ fontWeight: 700 }}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Sign in to your account to continue
          </Typography>

          <Card elevation={0} sx={{ border: 'none', boxShadow: 'none' }}>
            <CardContent sx={{ p: 0 }}>
              <Box
                component="form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
              >
                <TextField
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  size="medium"
                  {...register('email')}
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  size="medium"
                  {...register('password')}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((v) => !v)}
                            edge="end"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={isPending}
                  sx={{ mt: 1 }}
                  startIcon={isPending ? <CircularProgress size={18} color="inherit" /> : undefined}
                >
                  {isPending ? 'Signing in…' : 'Sign in'}
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
            Don't have an account?{' '}
            <Link
              to={ROUTES.REGISTER}
              style={{ color: '#0F4C81', fontWeight: 600, textDecoration: 'none' }}
            >
              Register
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { ArrowLeft, FilePlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { claimsService } from '@services/claims.service';
import { CLAIM_TYPE_OPTIONS, QUERY_KEYS } from '@constants/index';
import type { CreateClaimRequest } from '@/types';

const createClaimSchema = z.object({
  policyNumber: z.string().min(1, 'Policy number is required'),
  claimantName: z.string().min(1, 'Claimant name is required'),
  claimType: z.enum(['HEALTH', 'VEHICLE', 'PROPERTY', 'LIFE', 'TRAVEL', 'BUSINESS'], {
    error: 'Please select a claim type',
  }),
  claimAmount: z.number({ error: 'Enter a valid amount' }).min(1, 'Amount must be at least 1'),
  incidentDate: z.string().min(1, 'Incident date is required'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
});

type CreateClaimFormValues = z.infer<typeof createClaimSchema>;

export function CreateClaimPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateClaimFormValues>({
    resolver: zodResolver(createClaimSchema),
    defaultValues: {
      policyNumber: '',
      claimantName: '',
      claimType: undefined,
      claimAmount: undefined,
      incidentDate: '',
      description: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: CreateClaimRequest) => claimsService.create(payload),
    onSuccess: (newClaim) => {
      toast.success('Claim created successfully');
      void queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CLAIMS] });
      navigate(`/claims/${newClaim.id}`);
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : 'Failed to create claim. Please try again.';
      setServerError(message);
      toast.error(message);
    },
  });

  const onSubmit = (values: CreateClaimFormValues) => {
    setServerError(null);
    mutation.mutate(values as CreateClaimRequest);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Breadcrumb & back */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/claims')}
          size="small"
          variant="text"
          color="inherit"
        >
          Claims
        </Button>
        <Typography color="text.disabled">/</Typography>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          New Claim
        </Typography>
      </Box>

      {/* Page header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          New Claim
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Fill in the details below to submit a new insurance claim
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ maxWidth: 800 }}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Policy & Claimant Details
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Policy Number"
                  required
                  {...register('policyNumber')}
                  error={!!errors.policyNumber}
                  helperText={errors.policyNumber?.message}
                  placeholder="e.g. POL-10023"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Claimant Name"
                  required
                  {...register('claimantName')}
                  error={!!errors.claimantName}
                  helperText={errors.claimantName?.message}
                  placeholder="Full legal name"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name="claimType"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      select
                      label="Claim Type"
                      required
                      {...field}
                      value={field.value ?? ''}
                      error={!!errors.claimType}
                      helperText={errors.claimType?.message}
                    >
                      {CLAIM_TYPE_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Claim Amount ($)"
                  type="number"
                  required
                  {...register('claimAmount', { valueAsNumber: true })}
                  error={!!errors.claimAmount}
                  helperText={errors.claimAmount?.message}
                  slotProps={{ htmlInput: { min: 1, step: 0.01 } }}
                  placeholder="0.00"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Incident Date"
                  type="date"
                  required
                  {...register('incidentDate')}
                  error={!!errors.incidentDate}
                  helperText={errors.incidentDate?.message}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            <Typography variant="h6" gutterBottom>
              Incident Description
            </Typography>

            <TextField
              label="Description"
              multiline
              rows={5}
              required
              {...register('description')}
              error={!!errors.description}
              helperText={
                errors.description?.message ??
                'Provide a detailed description of the incident (minimum 20 characters)'
              }
              placeholder="Describe the incident in detail, including dates, locations, and circumstances…"
            />

            {serverError && (
              <Typography variant="body2" color="error" sx={{ mt: 2 }}>
                {serverError}
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Form actions */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/claims')}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            startIcon={
              mutation.isPending ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <FilePlus size={18} />
              )
            }
          >
            {mutation.isPending ? 'Submitting…' : 'Submit Claim'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

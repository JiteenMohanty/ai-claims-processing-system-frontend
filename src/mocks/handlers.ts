import { http, HttpResponse } from 'msw';
import type { AuthResponse, Claim, ClaimDetail, Page } from '../types';

// ---------------------------------------------------------------------------
// Shared mock data
// ---------------------------------------------------------------------------

const mockUser = {
  id: 'usr-001',
  email: 'officer@claims.dev',
  firstName: 'Jane',
  lastName: 'Smith',
  role: 'CLAIM_OFFICER' as const,
  createdAt: '2024-01-15T08:00:00Z',
};

const mockTokens = {
  accessToken: 'mock-access-token-abc123',
  refreshToken: 'mock-refresh-token-xyz789',
  expiresIn: 3600,
};

const mockClaims: Claim[] = [
  {
    id: 'clm-001',
    policyNumber: 'POL-2024-001',
    claimantName: 'Alice Johnson',
    claimType: 'HEALTH',
    status: 'UNDER_REVIEW',
    claimAmount: 15000,
    description: 'Medical expenses for emergency surgery.',
    incidentDate: '2024-03-10T00:00:00Z',
    createdAt: '2024-03-12T09:00:00Z',
    updatedAt: '2024-03-13T14:30:00Z',
  },
  {
    id: 'clm-002',
    policyNumber: 'POL-2024-002',
    claimantName: 'Bob Williams',
    claimType: 'VEHICLE',
    status: 'AI_REVIEW_IN_PROGRESS',
    claimAmount: 8500,
    description: 'Rear-end collision on highway.',
    incidentDate: '2024-03-08T00:00:00Z',
    createdAt: '2024-03-09T11:15:00Z',
    updatedAt: '2024-03-11T09:45:00Z',
  },
  {
    id: 'clm-003',
    policyNumber: 'POL-2024-003',
    claimantName: 'Carol Davis',
    claimType: 'PROPERTY',
    status: 'APPROVED',
    claimAmount: 32000,
    description: 'Water damage due to burst pipe.',
    incidentDate: '2024-02-20T00:00:00Z',
    createdAt: '2024-02-22T08:30:00Z',
    updatedAt: '2024-03-01T16:00:00Z',
  },
  {
    id: 'clm-004',
    policyNumber: 'POL-2024-004',
    claimantName: 'David Martinez',
    claimType: 'TRAVEL',
    status: 'REJECTED',
    claimAmount: 2200,
    description: 'Trip cancellation due to illness.',
    incidentDate: '2024-03-01T00:00:00Z',
    createdAt: '2024-03-02T10:00:00Z',
    updatedAt: '2024-03-05T12:00:00Z',
  },
  {
    id: 'clm-005',
    policyNumber: 'POL-2024-005',
    claimantName: 'Eve Thompson',
    claimType: 'LIFE',
    status: 'SUBMITTED',
    claimAmount: 250000,
    description: 'Life insurance benefit claim.',
    incidentDate: '2024-03-15T00:00:00Z',
    createdAt: '2024-03-16T07:45:00Z',
    updatedAt: '2024-03-16T07:45:00Z',
  },
];

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

export const handlers = [
  // POST /api/v1/auth/login
  http.post('/api/v1/auth/login', async () => {
    const response: AuthResponse = { user: mockUser, tokens: mockTokens };
    return HttpResponse.json(response, { status: 200 });
  }),

  // POST /api/v1/auth/register
  http.post('/api/v1/auth/register', async () => {
    const newUser = {
      ...mockUser,
      id: 'usr-002',
      email: 'newuser@claims.dev',
      firstName: 'New',
      lastName: 'User',
      role: 'CUSTOMER' as const,
      createdAt: new Date().toISOString(),
    };
    const response: AuthResponse = { user: newUser, tokens: mockTokens };
    return HttpResponse.json(response, { status: 201 });
  }),

  // POST /api/v1/auth/logout
  http.post('/api/v1/auth/logout', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // GET /api/v1/auth/me
  http.get('/api/v1/auth/me', () => {
    return HttpResponse.json(mockUser, { status: 200 });
  }),

  // GET /api/v1/claims
  http.get('/api/v1/claims', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 0);
    const size = Number(url.searchParams.get('size') ?? 10);

    const start = page * size;
    const content = mockClaims.slice(start, start + size);

    const response: Page<Claim> = {
      content,
      totalElements: mockClaims.length,
      totalPages: Math.ceil(mockClaims.length / size),
      number: page,
      size,
      first: page === 0,
      last: start + size >= mockClaims.length,
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // GET /api/v1/claims/:id
  http.get('/api/v1/claims/:id', ({ params }) => {
    const claim = mockClaims.find((c) => c.id === params.id);
    if (!claim) {
      return HttpResponse.json(
        { status: 404, error: 'Not Found', message: 'Claim not found' },
        { status: 404 },
      );
    }

    const claimDetail: ClaimDetail = {
      ...claim,
      documents: [],
      statusHistory: [
        {
          id: 'hist-001',
          oldStatus: null,
          newStatus: 'SUBMITTED',
          changedAt: claim.createdAt,
          changedBy: 'system',
          notes: 'Claim submitted by customer',
        },
        {
          id: 'hist-002',
          oldStatus: 'SUBMITTED',
          newStatus: claim.status,
          changedAt: claim.updatedAt,
          changedBy: 'officer@claims.dev',
          notes: 'Status updated by claims officer',
        },
      ],
      aiAnalysis:
        claim.status === 'AI_REVIEW_IN_PROGRESS' || claim.status === 'AI_REVIEW_COMPLETED'
          ? {
              id: 'ai-001',
              claimId: claim.id,
              riskScore: 0.23,
              summary:
                'The claim appears legitimate based on the supporting documentation provided.',
              fraudIndicators: [],
              recommendedAction: 'APPROVE',
              policyNumberExtracted: claim.policyNumber,
              customerNameExtracted: claim.claimantName,
              missingDocuments: [],
              processedAt: claim.updatedAt,
            }
          : undefined,
    };

    return HttpResponse.json(claimDetail, { status: 200 });
  }),

  // POST /api/v1/claims
  http.post('/api/v1/claims', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const newClaim: Claim = {
      id: `clm-${Date.now()}`,
      policyNumber: String(body.policyNumber ?? ''),
      claimantName: String(body.claimantName ?? ''),
      claimType: (body.claimType as Claim['claimType']) ?? 'HEALTH',
      status: 'SUBMITTED',
      claimAmount: Number(body.claimAmount ?? 0),
      description: String(body.description ?? ''),
      incidentDate: String(body.incidentDate ?? new Date().toISOString()),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(newClaim, { status: 201 });
  }),

  // GET /api/v1/documents/claim/:claimId
  http.get('/api/v1/documents/claim/:claimId', () => {
    return HttpResponse.json([], { status: 200 });
  }),
];

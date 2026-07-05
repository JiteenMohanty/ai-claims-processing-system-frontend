import React, { Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { ROUTES } from '@constants/index';
import { ProtectedRoute } from './ProtectedRoute';
import { LoadingSpinner } from '@components/common';
import { AppLayout } from '@layouts/AppLayout';
import { AuthLayout } from '@layouts/AuthLayout';
import { NotFoundPage } from '@pages/NotFoundPage';
import { AiProcessingPage } from '@pages/AiProcessingPage';
import { NotificationsPage } from '@pages/NotificationsPage';
import { ProfilePage } from '@pages/ProfilePage';
import { SettingsPage } from '@pages/SettingsPage';
import { AdminPage } from '@pages/AdminPage';

// Lazily loaded feature pages
const LoginPage = React.lazy(() =>
  import('@features/auth').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = React.lazy(() =>
  import('@features/auth').then((m) => ({ default: m.RegisterPage })),
);
const DashboardPage = React.lazy(() =>
  import('@features/dashboard').then((m) => ({ default: m.DashboardPage })),
);
const ClaimsListPage = React.lazy(() =>
  import('@features/claims').then((m) => ({ default: m.ClaimsListPage })),
);
const ClaimDetailPage = React.lazy(() =>
  import('@features/claims').then((m) => ({ default: m.ClaimDetailPage })),
);
const CreateClaimPage = React.lazy(() =>
  import('@features/claims').then((m) => ({ default: m.CreateClaimPage })),
);
const DocumentsPage = React.lazy(() =>
  import('@features/documents').then((m) => ({ default: m.DocumentsPage })),
);
const DocumentUploadPage = React.lazy(() =>
  import('@features/documents').then((m) => ({ default: m.DocumentUploadPage })),
);

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>;
}

const router = createBrowserRouter([
  // Root redirect
  {
    path: ROUTES.ROOT,
    element: <Navigate to={ROUTES.DASHBOARD} replace />,
  },

  // Auth routes (no app layout)
  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: (
          <SuspenseWrapper>
            <LoginPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: ROUTES.REGISTER,
        element: (
          <SuspenseWrapper>
            <RegisterPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },

  // Protected routes (inside AppLayout)
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: ROUTES.DASHBOARD,
            element: (
              <SuspenseWrapper>
                <DashboardPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: ROUTES.CLAIMS,
            element: (
              <SuspenseWrapper>
                <ClaimsListPage />
              </SuspenseWrapper>
            ),
          },
          // /claims/new must come before /claims/:id to avoid being captured as id="new"
          {
            path: ROUTES.CLAIM_CREATE,
            element: (
              <SuspenseWrapper>
                <CreateClaimPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: ROUTES.CLAIM_DETAIL,
            element: (
              <SuspenseWrapper>
                <ClaimDetailPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: ROUTES.DOCUMENTS,
            element: (
              <SuspenseWrapper>
                <DocumentsPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: ROUTES.DOCUMENT_UPLOAD,
            element: (
              <SuspenseWrapper>
                <DocumentUploadPage />
              </SuspenseWrapper>
            ),
          },
          {
            path: ROUTES.AI_PROCESSING,
            element: <AiProcessingPage />,
          },
          {
            path: ROUTES.NOTIFICATIONS,
            element: <NotificationsPage />,
          },
          {
            path: ROUTES.PROFILE,
            element: <ProfilePage />,
          },
          {
            path: ROUTES.SETTINGS,
            element: <SettingsPage />,
          },
          {
            path: ROUTES.ADMIN,
            element: <AdminPage />,
          },
        ],
      },
    ],
  },

  // 404 catch-all
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}

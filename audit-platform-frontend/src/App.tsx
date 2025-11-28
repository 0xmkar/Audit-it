import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { WagmiProvider, QueryClientProvider, RainbowKitProvider, config, queryClient } from './config/wagmi';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navigation } from './components/shared/Navigation';

// Pages  
import { Landing } from './pages/Landing';
import { SubmissionPage } from './pages/SubmissionPage';
import { UserDashboard } from './pages/UserDashboard';
import { AuditDetailPage } from './pages/AuditDetailPage';
import { AuditorDashboard } from './pages/auditor/AuditorDashboard';
import { AuditWorkspace } from './pages/auditor/AuditWorkspace';
import { NotFound } from './pages/NotFound';

// Protected Route component
function ProtectedRoute({ children, requireAuditor = false }: { children: React.ReactNode; requireAuditor?: boolean }) {
  const { isAuthenticated, isAuditor } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (requireAuditor && !isAuditor) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/submit"
          element={
            <ProtectedRoute>
              <SubmissionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/audit/:id"
          element={
            <ProtectedRoute>
              <AuditDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/auditor/dashboard"
          element={
            <ProtectedRoute requireAuditor>
              <AuditorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/auditor/workspace/:id"
          element={
            <ProtectedRoute requireAuditor>
              <AuditWorkspace />
            </ProtectedRoute>
          }
        />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRoutes />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#1f2937',
                    color: '#f3f4f6',
                    border: '1px solid #374151',
                  },
                  success: {
                    iconTheme: {
                      primary: '#22c55e',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </BrowserRouter>
          </AuthProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

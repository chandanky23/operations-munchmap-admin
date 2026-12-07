import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Refunds } from './pages/Refunds'
import { RefundDetail } from './pages/RefundDetail'
import { Issues } from './pages/Issues'
import { IssueDetail } from './pages/IssueDetail'
import { Feedback } from './pages/Feedback'
import { Employers } from './pages/Employers'
import { RestaurantApprovals } from './pages/RestaurantApprovals'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000, // 30 seconds
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/restaurants" replace />} />
              <Route path="restaurants" element={<RestaurantApprovals />} />
              <Route path="refunds" element={<Refunds />} />
              <Route path="refunds/:refundId" element={<RefundDetail />} />
              <Route path="issues" element={<Issues />} />
              <Route path="issues/:issueId" element={<IssueDetail />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="employers" element={<Employers />} />
            </Route>

            <Route path="*" element={<Navigate to="/restaurants" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App

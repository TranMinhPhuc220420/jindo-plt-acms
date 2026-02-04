import { Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import { ResponsiveLayout } from './components/layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DocumentsPage from './pages/DocumentsPage';
import CreateDocumentPage from './pages/CreateDocumentPage';
import EditDocumentPage from './pages/EditDocumentPage';
import ManagementPage from './pages/ManagementPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import './App.css';

/**
 * Main App Component
 * Configures routing with authentication protection and responsive layout
 */
function App() {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#1890ff',
          borderRadius: 6,
        },
      }}
    >
      <AntApp>
        <Routes>
          {/* Public Routes (Guest Only) */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />

          {/* Protected Routes with Responsive Layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <DashboardPage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <DocumentsPage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents/create"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <CreateDocumentPage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents/:id/edit"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <EditDocumentPage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/management"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <ManagementPage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ResponsiveLayout>
                  <ProfilePage />
                </ResponsiveLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* 404 Page */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
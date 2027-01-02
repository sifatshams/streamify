import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout';
import PageLoader from './components/PageLoader';

import useAuthUser from './hooks/useAuthUser';

import CallPage from './pages/CallPage';
import ChatPage from './pages/ChatPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotificationsPage from './pages/NotificationsPage';
import OnboardingPage from './pages/OnboardingPage';
import SignupPage from './pages/SignupPage';

const App = () => {
  const { isLoading, authUser } = useAuthUser();

  const isAuthenticated = Boolean(authUser);
  const isOnboarded = Boolean(authUser?.isOnboarded);

  if (isLoading) return <PageLoader />;

  // protect authenticated routes
  const protectedRoute = (element) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (!isOnboarded) {
      return <Navigate to="/onboarding" replace />;
    }

    return element;
  };

  return (
    <div className="h-screen" data-theme="night">
      {/* toast notifications */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1f2937',
            color: '#fff',
          },
        }}
      />

      <Routes>
        {/* home route */}
        <Route
          path="/"
          element={protectedRoute(
            <Layout>
              <HomePage />
            </Layout>,
          )}
        />

        {/* public routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={isOnboarded ? '/' : '/onboarding'} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to={isOnboarded ? '/' : '/onboarding'} replace />
            ) : (
              <SignupPage />
            )
          }
        />

        {/* onboarding route */}
        <Route
          path="/onboarding"
          element={
            isAuthenticated ? (
              isOnboarded ? (
                <Navigate to="/" replace />
              ) : (
                <OnboardingPage />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* protected routes */}
        <Route path="/chat" element={protectedRoute(<ChatPage />)} />

        <Route
          path="/notifications"
          element={protectedRoute(<NotificationsPage />)}
        />

        <Route path="/call" element={protectedRoute(<CallPage />)} />

        {/* fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;

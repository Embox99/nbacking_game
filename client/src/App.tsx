import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GamePage from './pages/GamePage';
import StatsPage from './pages/StatsPage';
import { ReactNode } from 'react';

function PrivateRoute({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    // While loading — render nothing, don't redirect yet
    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
      <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-dim)' }}>
        Loading...
      </span>
        </div>
    );
    // Only redirect after we know for sure there's no user
    return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? <Navigate to="/" replace /> : <>{children}</>;
}

function AppRoutes() {
    return (
        <BrowserRouter>
            <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
                <Navbar />
                <Routes>
                    <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                    <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                    <Route path="/" element={<GamePage />} />
                    <Route path="/stats" element={<PrivateRoute><StatsPage /></PrivateRoute>} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default function App() {
    return (
        <ErrorBoundary>
            <ThemeProvider>
                <AuthProvider>
                    <AppRoutes />
                </AuthProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
}
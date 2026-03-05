import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing    from './pages/Landing';
import Login      from './pages/Login';
import Register   from './pages/Register';
import Dashboard  from './pages/Dashboard';
import PublicEPK  from './pages/PublicEPK';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-[#F5C518] border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"                  element={<Landing />} />
          <Route path="/login"             element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register"          element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/dashboard"         element={<Protected><Dashboard /></Protected>} />
          <Route path="/epk/preview/:id"   element={<Protected><PublicEPK preview /></Protected>} />
          <Route path="/epk/:slug"         element={<PublicEPK />} />
          <Route path="*"                  element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

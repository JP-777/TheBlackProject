import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Fotos from './components/Fotos';
import Playlist from './components/Playlist';
import Torneos from './components/Torneos';
import Dedicatorias from './components/Dedicatorias';
import Retos from './components/Retos';
import Ranking from './components/Ranking';
import Admin from './components/Admin';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <div className="text-xl text-gray-600">Cargando...</div>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route 
        path="/login" 
        element={user ? <Navigate to="/" /> : <Login />} 
      />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/fotos" 
        element={
          <ProtectedRoute>
            <Fotos />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/playlist" 
        element={
          <ProtectedRoute>
            <Playlist />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/torneos" 
        element={
          <ProtectedRoute>
            <Torneos />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/dedicatorias" 
        element={
          <ProtectedRoute>
            <Dedicatorias />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/retos" 
        element={
          <ProtectedRoute>
            <Retos />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/ranking" 
        element={
          <ProtectedRoute>
            <Ranking />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;


import { Navigate, Route, Routes } from 'react-router-dom'
import NoAccessPage from './pages/NoAccess';
import './App.css'
import Home from './pages/Home'
import Login from './pages/Login'
import Usuarios from './pages/User/Usuarios'
import Layout from './components/layout/Layout'
import { useAuth } from './context/AuthContext'
import LoadingSpinner from './components/ui/LoadingSpinner';
import { ProtectedRoute } from './components/security/ProtectedRoute';
import RolePage from './pages/Role/RolePage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isRenewing } = useAuth()
  
  if (isLoading || isRenewing) {
    return <LoadingSpinner />
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isRenewing } = useAuth()
  
  if (isLoading || isRenewing) {
    return <LoadingSpinner />
  }
  
  // Si ya está autenticado, redirigir al home
  return isAuthenticated ? <Navigate to="/" /> : children
}

export default function App() {
  return (
    <Routes>
      {/* Ruta pública de login */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />

      {/* Rutas privadas con Layout */}
      <Route
        element={<PrivateRoute><Layout /></PrivateRoute>}
      >
        <Route path="/" element={<Home />} />
        
        {/* Ruta de Usuarios - Requiere acceso al módulo "Usuarios" */}
        <Route 
          path="/usuarios" 
          element={
            <ProtectedRoute requiredModule="Usuarios">
              <Usuarios />
            </ProtectedRoute>
          } 
        />
        
        {/* Ruta de Roles - Requiere acceso al módulo "Roles" */}
        <Route 
          path="/roles" 
          element={
            <ProtectedRoute requiredModule="Roles">
              <RolePage />
            </ProtectedRoute>
          } 
        />
      </Route>

  {/* Ruta de acceso denegado */}
  <Route path="/no-access" element={<NoAccessPage />} />

  {/* Ruta catch-all para rutas no encontradas */}
  <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
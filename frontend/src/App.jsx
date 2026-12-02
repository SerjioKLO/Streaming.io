import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { useAuth } from './context/AuthContext'
import AdminPage from './pages/AdminPage'
import CatalogoPage from './pages/CatalogoPage'
import CuentaPage from './pages/CuentaPage'
import LoginPage from './pages/LoginPage'
import PerfilesPage from './pages/PerfilesPage'
import ReportesPage from './pages/ReportesPage'

function RequireAuth({ children }) {
  const { session } = useAuth()
  if (!session?.token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function RequirePerfil({ children }) {
  const { perfilActivo } = useAuth()
  if (!perfilActivo) {
    return <Navigate to="/perfiles" replace />
  }
  return children
}

function RequireAdmin({ children }) {
  const { session } = useAuth()
  if (!session?.admin) {
    return <Navigate to="/catalogo" replace />
  }
  return children
}

export default function App() {
  const { session } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={session?.token ? <Navigate to="/perfiles" replace /> : <LoginPage />}
      />

      <Route
        path="/perfiles"
        element={
          <RequireAuth>
            <PerfilesPage />
          </RequireAuth>
        }
      />

      <Route
        element={
          <RequireAuth>
            <RequirePerfil>
              <Layout />
            </RequirePerfil>
          </RequireAuth>
        }
      >
        <Route path="/catalogo" element={<CatalogoPage />} />
        <Route path="/reportes" element={<ReportesPage />} />
        <Route path="/cuenta" element={<CuentaPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminPage />
            </RequireAdmin>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { getSession } from './api/api';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Drives from './pages/Drives';
import DriveDetail from './pages/DriveDetail';
import Company from './pages/Company';
import Applications from './pages/Applications';
import Admin from './pages/Admin';
import Reset from './pages/Reset';

function Protected({ role, children }) {
  const session = getSession();
  const location = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && session.role !== role) return <Navigate to={session.role === 'admin' ? '/admin' : '/drives'} replace />;
  return children;
}

export default function App() {
  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/company/:id" element={<Company />} />
        <Route element={<Layout />}>
          <Route path="/drives" element={<Protected role="student"><Drives /></Protected>} />
          <Route path="/drives/:id" element={<Protected role="student"><DriveDetail /></Protected>} />
          <Route path="/applications" element={<Protected role="student"><Applications /></Protected>} />
          <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

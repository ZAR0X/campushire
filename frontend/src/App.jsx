import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { getSession } from './api/api';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Drives from './pages/Drives';
import DriveDetail from './pages/DriveDetail';
import Company from './pages/Company';
import Applications from './pages/Applications';
import Profile from './pages/Profile';
import Home from './pages/Home';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDrives from './pages/admin/AdminDrives';
import DriveForm from './pages/admin/DriveForm';
import AdminDriveDetail from './pages/admin/AdminDriveDetail';
import AdminApplications from './pages/admin/AdminApplications';
import AdminStudents from './pages/admin/AdminStudents';
import AdminStudentDetail from './pages/admin/AdminStudentDetail';
import Reset from './pages/Reset';
import Live from './pages/Live';
import Board from './pages/Board';
import LiveList from './pages/admin/LiveList';
import LiveControl from './pages/admin/LiveControl';

function Protected({ role, children }) {
  const session = getSession();
  const location = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && session.role !== role) return <Navigate to={session.role === 'admin' ? '/admin' : '/home'} replace />;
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
        <Route path="/board/:id" element={<Board />} />
        <Route element={<Layout />}>
          <Route path="/drives" element={<Protected role="student"><Drives /></Protected>} />
          <Route path="/drives/:id" element={<Protected role="student"><DriveDetail /></Protected>} />
          <Route path="/applications" element={<Protected role="student"><Applications /></Protected>} />
          <Route path="/live" element={<Protected role="student"><Live /></Protected>} />
          <Route path="/admin/live" element={<Protected role="admin"><LiveList /></Protected>} />
          <Route path="/admin/live/:id" element={<Protected role="admin"><LiveControl /></Protected>} />
          <Route path="/home" element={<Protected role="student"><Home /></Protected>} />
          <Route path="/profile" element={<Protected role="student"><Profile /></Protected>} />
          <Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} />
          <Route path="/admin/drives" element={<Protected role="admin"><AdminDrives /></Protected>} />
          <Route path="/admin/drives/new" element={<Protected role="admin"><DriveForm /></Protected>} />
          <Route path="/admin/drives/:id" element={<Protected role="admin"><AdminDriveDetail /></Protected>} />
          <Route path="/admin/drives/:id/edit" element={<Protected role="admin"><DriveForm key="edit" /></Protected>} />
          <Route path="/admin/applications" element={<Protected role="admin"><AdminApplications /></Protected>} />
          <Route path="/admin/students" element={<Protected role="admin"><AdminStudents /></Protected>} />
          <Route path="/admin/students/:id" element={<Protected role="admin"><AdminStudentDetail /></Protected>} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

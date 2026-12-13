import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { getSession, logout } from '../api/api';

export function Brand() {
  return <span className="brand">Campus<span>Hire</span></span>;
}

export default function Layout() {
  const session = getSession();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="nav panel" id="main-nav">
        <NavLink to={session?.role === 'admin' ? '/admin' : '/home'} id="nav-home" style={{ textDecoration: 'none' }}>
          <Brand />
        </NavLink>
        <nav className="nav__links">
          {session?.role === 'student' && (
            <>
              <NavLink to="/home" id="nav-home-link" className="nav__link">Home</NavLink>
              <NavLink to="/drives" id="nav-drives" className="nav__link">Drives</NavLink>
              <NavLink to="/applications" id="nav-applications" className="nav__link">My applications</NavLink>
              <NavLink to="/profile" id="nav-profile" className="nav__link">Profile</NavLink>
            </>
          )}
          {session?.role === 'admin' && (
            <>
              <NavLink to="/admin" end id="nav-admin" className="nav__link">Dashboard</NavLink>
              <NavLink to="/admin/drives" id="nav-admin-drives" className="nav__link">Drives</NavLink>
              <NavLink to="/admin/applications" id="nav-admin-applications" className="nav__link">Applications</NavLink>
              <NavLink to="/admin/students" id="nav-admin-students" className="nav__link">Students</NavLink>
            </>
          )}
        </nav>
        <div className="nav__user">
          <span>{session?.role === 'admin' ? 'Officer' : 'Student'} · <strong id="nav-user-name">{session?.name}</strong></span>
          <button type="button" id="logout-btn" className="btn-ghost btn-ghost--sm" onClick={onLogout}>Log out</button>
        </div>
      </header>
      <Outlet />
      <footer className="footer" id="page-footer">
        <span>CampusHire placement portal</span>
        <a href="#top" id="back-to-top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top ↑</a>
      </footer>
    </>
  );
}

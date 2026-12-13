import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { getSession, hasLiveDay, logout } from '../api/api';

export function Brand() {
  return <span className="brand">Campus<span>Hire</span></span>;
}

// 16px outline icons for the sidebar. Decorative only: every link keeps its text label.
const ICONS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  drives: 'M4 7h16v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 12h16',
  applications: 'M8 4h8v3H8zM6 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M8 12h8M8 16h5',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  students: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6',
  live: 'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
  logout: 'M15 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3M10 8l-4 4 4 4M6 12h10',
};

function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

function Item({ to, id, icon, end, dot, children }) {
  return (
    <NavLink to={to} end={end} id={id} className="nav__link">
      <Icon name={icon} />
      <span>{children}</span>
      {dot && <span className="nav__dot" id={`${id}-dot`} title="Live now" />}
    </NavLink>
  );
}

export default function Layout() {
  const session = getSession();
  const navigate = useNavigate();
  const isAdmin = session?.role === 'admin';
  const liveNow = hasLiveDay();
  const initials = (session?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('');

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className="sidebar" id="main-nav">
        <div className="sidebar__top">
          <NavLink to={isAdmin ? '/admin' : '/home'} id="nav-home" className="sidebar__brand">
            <Brand />
          </NavLink>
          <span className="sidebar__scope">{isAdmin ? 'Placement office' : 'Student portal'}</span>
        </div>

        <nav className="nav__links" aria-label="Main">
          {session?.role === 'student' && (
            <>
              <Item to="/home" id="nav-home-link" icon="home">Home</Item>
              <Item to="/live" id="nav-live" icon="live" dot={liveNow}>Drive day</Item>
              <Item to="/drives" id="nav-drives" icon="drives">Drives</Item>
              <Item to="/applications" id="nav-applications" icon="applications">My applications</Item>
              <Item to="/profile" id="nav-profile" icon="profile">Profile</Item>
            </>
          )}
          {isAdmin && (
            <>
              <Item to="/admin" end id="nav-admin" icon="dashboard">Dashboard</Item>
              <Item to="/admin/live" id="nav-admin-live" icon="live" dot={liveNow}>Drive day</Item>
              <Item to="/admin/drives" id="nav-admin-drives" icon="drives">Drives</Item>
              <Item to="/admin/applications" id="nav-admin-applications" icon="applications">Applications</Item>
              <Item to="/admin/students" id="nav-admin-students" icon="students">Students</Item>
            </>
          )}
        </nav>

        <div className="nav__user">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <span className="nav__who">
            <strong id="nav-user-name">{session?.name}</strong>
            <span>{isAdmin ? 'Placement officer' : 'Student'}</span>
          </span>
          <button type="button" id="logout-btn" className="logout" onClick={onLogout}>
            <Icon name="logout" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <Outlet />
        <footer className="footer" id="page-footer">
          <span>CampusHire placement portal</span>
          <a href="#top" id="back-to-top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top ↑</a>
        </footer>
      </div>
    </div>
  );
}

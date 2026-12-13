import useLive from '../../hooks/useLive';
import { LiveNow } from './LiveList';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard, getLiveDrivesForAdmin } from '../../api/api';

const TASKS = [
  { to: '/admin/drives/new', id: 'task-new-drive', title: 'Post a new drive', text: 'Add a company, its package and its eligibility criteria.' },
  { to: '/admin/drives', id: 'task-drives', title: 'Manage drives', text: 'See every company, edit criteria, close or delete a drive.' },
  { to: '/admin/applications?status=Under%20review', id: 'task-review', title: 'Review applications', text: 'Shortlist, reject or make offers. Students accept or decline them.' },
  { to: '/admin/students', id: 'task-students', title: 'Student records', text: 'Look up any student and correct their CGPA or backlogs.' },
];

export default function AdminDashboard() {
  const { data: liveDays } = useLive(getLiveDrivesForAdmin, [], 5000);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { getDashboard().then(setData).catch((e) => setError(e.message)); }, []);

  return (
    <main className="page">
      <span className="eyebrow">Placement officer</span>
      <h1 className="display" id="dashboard-heading">Placement <em>overview</em></h1>
      <p className="lead">You post company drives and set who can apply, review every application, and keep student records correct.</p>

      {error && <p className="notice notice--error" id="dashboard-error">{error}</p>}
      {!data && !error && <div className="loader" id="dashboard-loading">Loading overview…</div>}

      {data && (
        <>
          <LiveNow drives={(liveDays || []).filter((d) => d.status === 'live')} />

      <dl className="stats">
            <div className="panel stat"><dt>Open drives</dt><dd id="stat-open-drives">{data.openDrives}<small className="muted"> / {data.totalDrives}</small></dd></div>
            <div className="panel stat"><dt>Students placed</dt><dd id="stat-placed">{data.placed}<small className="muted"> / {data.students}</small></dd></div>
            <div className="panel stat"><dt>Waiting for review</dt><dd id="stat-pending">{data.pending}</dd></div>
            <div className="panel stat"><dt>Highest offer</dt><dd id="stat-highest">{data.highestOffer} <small className="muted">LPA</small></dd></div>
          </dl>

          <section className="tasks">
            {TASKS.map((t) => (
              <Link key={t.id} to={t.to} id={t.id} className="task panel">
                <b>{t.title}</b>
                <span className="muted small">{t.text}</span>
                <span className="task__go" aria-hidden="true">→</span>
              </Link>
            ))}
          </section>

          <div className="grid-2" style={{ marginTop: '1.25rem', alignItems: 'start' }}>
            <section className="panel section" style={{ marginTop: 0 }}>
              <h2 className="h2">Placement by branch</h2>
              <table className="table" id="branch-table">
                <thead><tr><th>Branch</th><th>Students</th><th>Placed</th><th>%</th></tr></thead>
                <tbody>
                  {data.branches.map((b) => (
                    <tr key={b.branch} id={`branch-row-${b.branch}`}>
                      <td className="company">{b.branch}</td>
                      <td>{b.students}</td>
                      <td>{b.placed}</td>
                      <td>
                        <div className="bar" title={`${b.percent}%`}><span style={{ width: `${b.percent}%` }} /></div>
                        <span className="small">{b.percent}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="panel section" style={{ marginTop: 0 }}>
              <h2 className="h2">Deadlines coming up</h2>
              <table className="table" id="upcoming-table">
                <thead><tr><th>Company</th><th>Deadline</th><th>Applicants</th></tr></thead>
                <tbody>
                  {data.upcoming.map((d) => (
                    <tr key={d.id} id={`upcoming-row-${d.id}`}>
                      <td className="company"><Link to={`/admin/drives/${d.id}`} id={`upcoming-link-${d.id}`}>{d.company}</Link></td>
                      <td>{d.deadline}</td>
                      <td>{d.applicants}</td>
                    </tr>
                  ))}
                  {data.upcoming.length === 0 && <tr><td colSpan={3} className="muted">No open drives.</td></tr>}
                </tbody>
              </table>
            </section>
          </div>
        </>
      )}
    </main>
  );
}

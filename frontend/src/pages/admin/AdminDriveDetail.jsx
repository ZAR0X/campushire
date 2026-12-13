import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getDriveForAdmin } from '../../api/api';
import ApplicationsTable from '../../components/ApplicationsTable';

// One drive: its criteria, everyone who applied, and eligible students who have not applied yet.
export default function AdminDriveDetail() {
  const { id } = useParams();
  const [drive, setDrive] = useState(null);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = useCallback(() => getDriveForAdmin(id).then(setDrive).catch((e) => setError(e.message)), [id]);
  useEffect(() => { setDrive(null); load(); }, [load]);

  if (error) return <main className="page"><p className="notice notice--error" id="admin-drive-error">{error}</p></main>;
  if (!drive) return <main className="page"><div className="loader" id="admin-drive-loading">Loading drive…</div></main>;

  const rows = statusFilter ? drive.applicants.filter((a) => a.status === statusFilter) : drive.applicants;

  return (
    <main className="page">
      <Link to="/admin/drives" id="admin-drive-back" className="btn-ghost btn-ghost--sm">← All drives</Link>
      <div className="spread" style={{ marginTop: '1.5rem', alignItems: 'end' }}>
        <div>
          <span className="eyebrow">{drive.type} · {drive.closedByOfficer ? 'Closed by officer' : drive.closed ? 'Deadline passed' : 'Open'}</span>
          <h1 className="display" id="admin-drive-title">{drive.company}</h1>
          <p className="lead" id="admin-drive-role">{drive.role} · {drive.location}</p>
        </div>
        <Link to={`/admin/drives/${drive.id}/edit`} id="admin-drive-edit-btn" className="btn">Edit criteria</Link>
      </div>

      <dl className="facts">
        <div className="fact"><dt>Package</dt><dd id="admin-fact-package">{drive.packageLpa} LPA</dd></div>
        <div className="fact"><dt>Min CGPA</dt><dd id="admin-fact-cgpa">{drive.minCgpa.toFixed(1)}</dd></div>
        <div className="fact"><dt>Branches</dt><dd id="admin-fact-branches" style={{ fontSize: '1.125rem' }}>{drive.branches.join(', ')}</dd></div>
        <div className="fact"><dt>Deadline</dt><dd id="admin-fact-deadline">{drive.deadline}</dd></div>
      </dl>
      <p className="muted small" id="admin-fact-slots" style={{ marginTop: '0.75rem' }}>Interview dates: {(drive.slots || []).join(', ') || 'none'}</p>

      <dl className="stats">
        <div className="panel stat"><dt>Eligible students</dt><dd id="drive-stat-eligible">{drive.eligibleCount}</dd></div>
        <div className="panel stat"><dt>Applied</dt><dd id="drive-stat-applied">{drive.applicants.filter((a) => a.status !== 'Withdrawn').length}</dd></div>
        <div className="panel stat"><dt>Shortlisted</dt><dd id="drive-stat-shortlisted">{drive.shortlisted}</dd></div>
        <div className="panel stat"><dt>Selected</dt><dd id="drive-stat-selected">{drive.selected}</dd></div>
      </dl>

      <section className="panel section">
        <div className="spread">
          <h2 className="h2" style={{ marginBottom: 0 }}>Applicants</h2>
          <div className="field" style={{ minWidth: '12rem' }}>
            <label className="label" htmlFor="drive-applicant-status">Status</label>
            <select id="drive-applicant-status" className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {['Applied', 'Under review', 'Shortlisted', 'Rejected', 'Selected', 'Offer accepted', 'Offer declined', 'Withdrawn'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <ApplicationsTable rows={rows} onChanged={load} showDrive={false} />
        </div>
      </section>

      <section className="panel section">
        <h2 className="h2">Eligible but not applied</h2>
        <p className="muted small" style={{ marginBottom: '1rem' }}>These students meet every criterion but have not applied. Remind them before the deadline.</p>
        <table className="table" id="eligible-not-applied-table">
          <thead><tr><th>Student</th><th>Roll no</th><th>Branch</th><th>CGPA</th></tr></thead>
          <tbody>
            {drive.eligibleNotApplied.map((s) => (
              <tr key={s.id} id={`eligible-row-${s.id}`}>
                <td className="company"><Link to={`/admin/students/${s.id}`}>{s.name}</Link></td>
                <td>{s.roll}</td>
                <td>{s.branch}</td>
                <td>{s.cgpa.toFixed(2)}</td>
              </tr>
            ))}
            {drive.eligibleNotApplied.length === 0 && <tr><td colSpan={4} className="muted" id="no-eligible-left">Every eligible student has applied.</td></tr>}
          </tbody>
        </table>
      </section>
    </main>
  );
}

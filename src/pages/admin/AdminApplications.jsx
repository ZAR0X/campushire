import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAllApplications, getAllDrivesForAdmin } from '../../api/api';
import ApplicationsTable from '../../components/ApplicationsTable';

const STATUSES = ['Applied', 'Under review', 'Shortlisted', 'Rejected', 'Selected', 'Offer accepted', 'Offer declined', 'Withdrawn'];

// Every application across all drives, with shortlist actions.
export default function AdminApplications() {
  const [params] = useSearchParams();
  const [drives, setDrives] = useState([]);
  const [filters, setFilters] = useState({ driveId: params.get('driveId') || '', status: params.get('status') || '' });
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => getAllApplications(filters).then(setRows).catch((e) => setError(e.message)), [filters]);

  useEffect(() => { getAllDrivesForAdmin().then(setDrives).catch(() => {}); }, []);
  useEffect(() => { setRows(null); load(); }, [load]);

  const count = (status) => (rows || []).filter((r) => r.status === status).length;

  return (
    <main className="page">
      <span className="eyebrow">Shortlisting</span>
      <h1 className="display" id="admin-heading">All <em>applications</em></h1>
      <p className="lead">Tick rows and use the buttons, or right-click a row. Double-click a CGPA to correct it. Click a name to open the student's record.</p>

      <dl className="stats">
        <div className="panel stat"><dt>Showing</dt><dd id="stat-total">{rows ? rows.length : '–'}</dd></div>
        <div className="panel stat"><dt>Waiting for review</dt><dd id="stat-review">{rows ? count('Under review') + count('Applied') : '–'}</dd></div>
        <div className="panel stat"><dt>Shortlisted</dt><dd id="stat-shortlisted">{rows ? count('Shortlisted') : '–'}</dd></div>
        <div className="panel stat"><dt>Offers (made / accepted)</dt><dd id="stat-selected">{rows ? `${count('Selected')} / ${count('Offer accepted')}` : '–'}</dd></div>
      </dl>

      <section className="panel section">
        <div className="grid-2">
          <div className="field">
            <label className="label" htmlFor="admin-filter-drive">Drive</label>
            <select id="admin-filter-drive" className="select" value={filters.driveId} onChange={(e) => setFilters({ ...filters, driveId: e.target.value })}>
              <option value="">All drives</option>
              {drives.map((d) => <option key={d.id} value={d.id}>{d.company} · {d.role}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="admin-filter-status">Status</label>
            <select id="admin-filter-status" className="select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section className="panel section">
        {error && <p className="notice notice--error" id="admin-error">{error}</p>}
        {!rows && !error && <div className="loader" id="admin-loading">Loading applications…</div>}
        {rows && <ApplicationsTable rows={rows} onChanged={load} />}
      </section>
    </main>
  );
}

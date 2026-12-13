import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteDrive, getAllDrivesForAdmin, setDriveClosed } from '../../api/api';
import Toast from '../../components/Toast';

export default function AdminDrives() {
  const [searchText, setSearchText] = useState('');
  const [filters, setFilters] = useState({ search: '', state: '' });
  const [drives, setDrives] = useState(null);
  const [toast, setToast] = useState('');
  const [busyId, setBusyId] = useState(null);
  const clearToast = useCallback(() => setToast(''), []);

  const load = useCallback(() => getAllDrivesForAdmin(filters).then(setDrives).catch((e) => setToast(e.message)), [filters]);
  useEffect(() => { setDrives(null); load(); }, [load]);

  const toggleClosed = async (d) => {
    const closing = !d.closedByOfficer;
    if (closing && !window.confirm(`Close the ${d.company} drive? Students will no longer be able to apply.`)) return;
    setBusyId(d.id);
    try {
      await setDriveClosed(d.id, closing);
      setToast(`${d.company} drive ${closing ? 'closed' : 'reopened'}.`);
      await load();
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (d) => {
    if (!window.confirm(`Delete the ${d.company} drive? This cannot be undone.`)) return;
    setBusyId(d.id);
    try {
      await deleteDrive(d.id);
      setToast(`${d.company} drive deleted.`);
      await load();
    } catch (e) {
      window.alert(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="page">
      <div className="spread" style={{ alignItems: 'end' }}>
        <div>
          <span className="eyebrow">Companies</span>
          <h1 className="display" id="admin-drives-heading">All <em>drives</em></h1>
          <p className="lead">Each drive is one company hiring for one role. Its criteria decide which students can apply.</p>
        </div>
        <Link to="/admin/drives/new" id="new-drive-btn" className="btn">New drive</Link>
      </div>

      <form className="panel section row" id="admin-drive-filters" style={{ alignItems: 'end' }}
        onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, search: searchText }); }}>
        <div className="field" style={{ flex: 2, minWidth: '14rem' }}>
          <label className="label" htmlFor="admin-drive-search">Search company or role</label>
          <input id="admin-drive-search" className="input" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        </div>
        <div className="field" style={{ flex: 1, minWidth: '10rem' }}>
          <label className="label" htmlFor="admin-drive-state">Show</label>
          <select id="admin-drive-state" className="select" value={filters.state} onChange={(e) => setFilters({ ...filters, state: e.target.value })}>
            <option value="">All drives</option>
            <option value="open">Open only</option>
            <option value="closed">Closed only</option>
          </select>
        </div>
        <button type="submit" id="admin-drive-search-btn" className="btn-ghost" style={{ minHeight: '3rem' }}>Search</button>
      </form>

      <section className="panel" style={{ marginTop: '1.25rem' }}>
        {!drives && <div className="loader" id="admin-drives-loading" style={{ paddingLeft: '1.5rem' }}>Loading drives…</div>}
        {drives && (
          <div className="table-wrap">
            <table className="table" id="admin-drives-table">
              <thead>
                <tr>
                  <th>Company and role</th><th>Package</th><th>Criteria</th><th>Deadline</th>
                  <th>Applied</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {drives.map((d) => (
                  <tr key={d.id} id={`admin-drive-row-${d.id}`} data-company={d.company}>
                    <td>
                      <Link to={`/admin/drives/${d.id}`} id={`admin-drive-link-${d.id}`} className="company">{d.company}</Link>
                      <div className="muted small">{d.role} · {d.type}</div>
                    </td>
                    <td className="nowrap">{d.packageLpa} LPA</td>
                    <td className="small">
                      <span className="nowrap">CGPA ≥ {d.minCgpa.toFixed(1)}</span>
                      <div className="muted" title={d.branches.join(', ')}>{d.branches.length === 6 ? 'All branches' : d.branches.join(', ')}</div>
                    </td>
                    <td className="nowrap">{d.deadline}</td>
                    <td id={`admin-drive-applicants-${d.id}`} className="nowrap">{d.applicants}<span className="muted small"> / {d.eligibleCount} eligible</span></td>
                    <td>
                      <span className={`badge ${d.closed ? 'badge--bad' : 'badge--ok'}`} id={`admin-drive-status-${d.id}`}>
                        {d.closedByOfficer ? 'Closed by officer' : d.closed ? 'Deadline passed' : 'Open'}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <Link to={`/admin/drives/${d.id}`} id={`view-applicants-${d.id}`} className="btn-ghost btn-ghost--sm">Applicants</Link>
                        <Link to={`/admin/drives/${d.id}/edit`} id={`edit-drive-${d.id}`} className="btn-ghost btn-ghost--sm">Edit</Link>
                        <button type="button" id={`toggle-drive-${d.id}`} className="btn-ghost btn-ghost--sm" disabled={busyId === d.id} onClick={() => toggleClosed(d)}>
                          {d.closedByOfficer ? 'Reopen' : 'Close'}
                        </button>
                        <button type="button" id={`delete-drive-${d.id}`} className="btn-ghost btn-ghost--sm btn-ghost--danger" disabled={busyId === d.id} onClick={() => onDelete(d)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {drives.length === 0 && <tr><td colSpan={7} className="muted" id="no-admin-drives">No drives match.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Toast message={toast} onDone={clearToast} />
    </main>
  );
}

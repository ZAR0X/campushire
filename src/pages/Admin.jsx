import { useCallback, useEffect, useState } from 'react';
import { getAllApplications, getAllDrivesForAdmin, setStatus, updateStudentCgpa } from '../api/api';
import Toast from '../components/Toast';

const STATUSES = ['Applied', 'Under review', 'Shortlisted', 'Rejected', 'Selected', 'Withdrawn'];
const badgeClass = (status) => `badge badge--${status.replace(' ', '-')}`;

// Double-click the CGPA to edit it. Enter saves, Escape cancels.
function CgpaCell({ row, onSaved, onError }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(row.cgpa));

  const save = async () => {
    try {
      await updateStudentCgpa(row.studentId, value);
      setEditing(false);
      onSaved();
    } catch (e) {
      onError(e.message);
    }
  };

  if (!editing) {
    return (
      <td className="cgpa-cell" id={`cgpa-${row.id}`} title="Double-click to edit"
        onDoubleClick={() => { setValue(String(row.cgpa)); setEditing(true); }}>
        {row.cgpa.toFixed(2)}
      </td>
    );
  }
  return (
    <td>
      <input id={`cgpa-input-${row.id}`} className="input" type="number" step="0.01" autoFocus value={value}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false); }}
        onBlur={() => setEditing(false)} />
    </td>
  );
}

export default function Admin() {
  const [drives, setDrives] = useState([]);
  const [filters, setFilters] = useState({ driveId: '', status: '' });
  const [rows, setRows] = useState(null);
  const [selected, setSelected] = useState([]);
  const [menu, setMenu] = useState(null); // { x, y, row }
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const clearToast = useCallback(() => setToast(''), []);

  const load = useCallback(() => getAllApplications(filters).then(setRows).catch((e) => setToast(e.message)), [filters]);

  useEffect(() => { getAllDrivesForAdmin().then(setDrives); }, []);
  useEffect(() => { setRows(null); setSelected([]); load(); }, [load]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => { window.removeEventListener('click', close); window.removeEventListener('scroll', close, true); };
  }, [menu]);

  const change = async (ids, status) => {
    if (!ids.length) return;
    if (status === 'Selected' && !window.confirm(`Mark ${ids.length} application(s) as Selected? This records an offer for the student.`)) return;
    setBusy(true);
    try {
      const n = await setStatus(ids, status);
      setToast(`${n} application(s) marked ${status}.`);
      setSelected([]);
      await load();
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allIds = rows ? rows.map((r) => r.id) : [];
  const allChecked = allIds.length > 0 && allIds.every((id) => selected.includes(id));

  const count = (status) => (rows || []).filter((r) => r.status === status).length;

  return (
    <main className="page">
      <span className="eyebrow">Placement officer</span>
      <h1 className="display" id="admin-heading">Shortlist <em>candidates</em></h1>
      <p className="lead">Tick rows and use the buttons, or right-click a row. Double-click a CGPA to correct it.</p>

      <dl className="stats">
        <div className="panel stat"><dt>Applications</dt><dd id="stat-total">{rows ? rows.length : '–'}</dd></div>
        <div className="panel stat"><dt>Under review</dt><dd id="stat-review">{rows ? count('Under review') + count('Applied') : '–'}</dd></div>
        <div className="panel stat"><dt>Shortlisted</dt><dd id="stat-shortlisted">{rows ? count('Shortlisted') : '–'}</dd></div>
        <div className="panel stat"><dt>Selected</dt><dd id="stat-selected">{rows ? count('Selected') : '–'}</dd></div>
      </dl>

      <section className="panel section">
        <div className="grid-3">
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
          <div className="field" style={{ alignSelf: 'end' }}>
            <div className="row">
              <button type="button" id="bulk-shortlist-btn" className="btn-ghost" disabled={busy || !selected.length} onClick={() => change(selected, 'Shortlisted')}>Shortlist</button>
              <button type="button" id="bulk-reject-btn" className="btn-ghost btn-ghost--danger" disabled={busy || !selected.length} onClick={() => change(selected, 'Rejected')}>Reject</button>
              <button type="button" id="bulk-select-btn" className="btn-ghost" disabled={busy || !selected.length} onClick={() => change(selected, 'Selected')}>Mark selected</button>
            </div>
          </div>
        </div>
        <p className="muted small" id="selected-count" style={{ marginTop: '0.75rem' }}>{selected.length} row(s) ticked</p>
      </section>

      <section className="panel" style={{ marginTop: '1.25rem' }}>
        {!rows && <div className="loader" id="admin-loading" style={{ paddingLeft: '1.5rem' }}>Loading applications…</div>}
        {rows && (
          <div className="table-wrap">
            <table className="table" id="admin-table">
              <thead>
                <tr>
                  <th><input type="checkbox" id="select-all" aria-label="Tick all rows" checked={allChecked}
                    onChange={(e) => setSelected(e.target.checked ? allIds : [])} /></th>
                  <th>#</th><th>Student</th><th>Roll no</th><th>Branch</th><th>CGPA</th><th>Backlogs</th><th>Drive</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} id={`admin-row-${r.id}`} data-roll={r.roll} className={selected.includes(r.id) ? 'is-selected' : ''}
                    onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, row: r }); }}>
                    <td><input type="checkbox" id={`select-${r.id}`} aria-label={`Tick ${r.studentName}`} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                    <td>{r.id}</td>
                    <td className="company">{r.studentName}</td>
                    <td>{r.roll}</td>
                    <td>{r.branch}</td>
                    <CgpaCell row={r} onSaved={() => { setToast(`CGPA updated for ${r.studentName}.`); load(); }} onError={setToast} />
                    <td>{r.backlogs}</td>
                    <td>{r.company}</td>
                    <td><span className={badgeClass(r.status)} id={`admin-status-${r.id}`}>{r.status}</span></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={9} className="muted" id="no-admin-rows">No applications match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {menu && (
        <ul className="context-menu" id="row-menu" style={{ left: menu.x, top: menu.y }} onClick={(e) => e.stopPropagation()}>
          <li><button type="button" id="menu-shortlist" onClick={() => { setMenu(null); change([menu.row.id], 'Shortlisted'); }}>Shortlist</button></li>
          <li><button type="button" id="menu-reject" onClick={() => { setMenu(null); change([menu.row.id], 'Rejected'); }}>Reject</button></li>
          <li><button type="button" id="menu-select" onClick={() => { setMenu(null); change([menu.row.id], 'Selected'); }}>Mark selected</button></li>
        </ul>
      )}

      <Toast message={toast} onDone={clearToast} />
    </main>
  );
}

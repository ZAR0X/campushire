import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { setStatus, updateStudentCgpa } from '../api/api';
import Toast from './Toast';

export const badgeClass = (status) => `badge badge--${status.replace(' ', '-')}`;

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

// Applications with shortlist actions. Used on the Applications page and on each drive's page.
// Tick rows and use the buttons, or right-click a row for its menu.
export default function ApplicationsTable({ rows, onChanged, showDrive = true }) {
  const [selected, setSelected] = useState([]);
  const [menu, setMenu] = useState(null); // { x, y, row }
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const clearToast = useCallback(() => setToast(''), []);

  useEffect(() => { setSelected((s) => s.filter((id) => rows.some((r) => r.id === id))); }, [rows]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => { window.removeEventListener('click', close); window.removeEventListener('scroll', close, true); };
  }, [menu]);

  const change = async (ids, status) => {
    if (!ids.length) return;
    if (status === 'Selected' && !window.confirm(`Mark ${ids.length} application(s) as Selected? The student will be asked to accept or decline the offer.`)) return;
    setBusy(true);
    try {
      const n = await setStatus(ids, status);
      setToast(`${n} application(s) marked ${status}.`);
      setSelected([]);
      await onChanged();
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allIds = rows.map((r) => r.id);
  const allChecked = allIds.length > 0 && allIds.every((id) => selected.includes(id));
  const cols = showDrive ? 9 : 8;

  return (
    <>
      <div className="spread table-actions" id="bulk-actions">
        <span className="muted small" id="selected-count">{selected.length} of {rows.length} ticked</span>
        <div className="row">
          <button type="button" id="bulk-shortlist-btn" className="btn-ghost" disabled={busy || !selected.length} onClick={() => change(selected, 'Shortlisted')}>Shortlist</button>
          <button type="button" id="bulk-reject-btn" className="btn-ghost btn-ghost--danger" disabled={busy || !selected.length} onClick={() => change(selected, 'Rejected')}>Reject</button>
          <button type="button" id="bulk-select-btn" className="btn-ghost" disabled={busy || !selected.length} onClick={() => change(selected, 'Selected')}>Mark selected</button>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table" id="admin-table">
          <thead>
            <tr>
              <th><input type="checkbox" id="select-all" aria-label="Tick all rows" checked={allChecked}
                onChange={(e) => setSelected(e.target.checked ? allIds : [])} /></th>
              <th>#</th><th>Student</th><th>Roll no</th><th>Branch</th><th>CGPA</th><th>Backlogs</th>
              {showDrive && <th>Drive</th>}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} id={`admin-row-${r.id}`} data-roll={r.roll} className={selected.includes(r.id) ? 'is-selected' : ''}
                onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY, row: r }); }}>
                <td><input type="checkbox" id={`select-${r.id}`} aria-label={`Tick ${r.studentName}`} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                <td>{r.id}</td>
                <td className="company"><Link to={`/admin/students/${r.studentId}`} id={`student-link-${r.id}`}>{r.studentName}</Link></td>
                <td>{r.roll}</td>
                <td>{r.branch}</td>
                <CgpaCell row={r} onSaved={() => { setToast(`CGPA updated for ${r.studentName}.`); onChanged(); }} onError={setToast} />
                <td>{r.backlogs}</td>
                {showDrive && <td><Link to={`/admin/drives/${r.driveId}`} id={`drive-link-${r.id}`}>{r.company}</Link></td>}
                <td><span className={badgeClass(r.status)} id={`admin-status-${r.id}`}>{r.status}</span></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={cols} className="muted" id="no-admin-rows">No applications match.</td></tr>}
          </tbody>
        </table>
      </div>

      {menu && (
        <ul className="context-menu" id="row-menu" style={{ left: menu.x, top: menu.y }} onClick={(e) => e.stopPropagation()}>
          <li><button type="button" id="menu-shortlist" onClick={() => { setMenu(null); change([menu.row.id], 'Shortlisted'); }}>Shortlist</button></li>
          <li><button type="button" id="menu-reject" onClick={() => { setMenu(null); change([menu.row.id], 'Rejected'); }}>Reject</button></li>
          <li><button type="button" id="menu-select" onClick={() => { setMenu(null); change([menu.row.id], 'Selected'); }}>Mark selected</button></li>
        </ul>
      )}

      <Toast message={toast} onDone={clearToast} />
    </>
  );
}

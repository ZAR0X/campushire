import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getStudentForAdmin, updateStudent } from '../../api/api';
import { badgeClass } from '../../components/ApplicationsTable';

// One student's record. The officer can correct CGPA and backlogs here;
// eligibility for every drive updates straight away.
export default function AdminStudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [form, setForm] = useState({ cgpa: '', backlogs: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => getStudentForAdmin(id).then((s) => {
    setStudent(s);
    setForm({ cgpa: String(s.cgpa), backlogs: String(s.backlogs) });
  }).catch((e) => setError(e.message)), [id]);

  useEffect(() => { load(); }, [load]);

  const onSave = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      await updateStudent(id, form);
      await load();
      setMessage('Academic record updated. Eligibility has been rechecked for every drive.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!student) return <main className="page">{error ? <p className="notice notice--error">{error}</p> : <div className="loader" id="student-loading">Loading student…</div>}</main>;

  return (
    <main className="page">
      <Link to="/admin/students" id="student-back" className="btn-ghost btn-ghost--sm">← All students</Link>
      <span className="eyebrow" style={{ display: 'flex', marginTop: '1.5rem' }}>{student.roll} · {student.branch}</span>
      <h1 className="display" id="student-name">{student.name}</h1>
      <p className="lead" id="student-email">{student.email}</p>

      <dl className="facts">
        <div className="fact"><dt>CGPA</dt><dd id="student-cgpa">{student.cgpa.toFixed(2)}</dd></div>
        <div className="fact"><dt>Backlogs</dt><dd id="student-backlogs">{student.backlogs}</dd></div>
        <div className="fact"><dt>Applications</dt><dd id="student-applications">{student.applications}</dd></div>
        <div className="fact"><dt>Current offer</dt><dd id="student-offer">{student.placed ? `${student.currentOfferLpa} LPA` : 'None'}</dd></div>
      </dl>

      <div className="grid-2" style={{ marginTop: '1.25rem', alignItems: 'start' }}>
        <form className="panel section" id="student-edit-form" style={{ marginTop: 0 }} onSubmit={onSave} noValidate>
          <h2 className="h2">Correct academic record</h2>
          <div className="grid-2">
            <div className="field">
              <label className="label" htmlFor="edit-cgpa">CGPA</label>
              <input id="edit-cgpa" type="number" step="0.01" className="input" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
            </div>
            <div className="field">
              <label className="label" htmlFor="edit-backlogs">Active backlogs</label>
              <input id="edit-backlogs" type="number" min="0" className="input" value={form.backlogs} onChange={(e) => setForm({ ...form, backlogs: e.target.value })} />
            </div>
          </div>
          {error && <p className="notice notice--error" id="student-edit-error" style={{ marginTop: '1rem' }}>{error}</p>}
          {message && <p className="notice notice--ok" id="student-edit-success" style={{ marginTop: '1rem' }}>{message}</p>}
          <button type="submit" id="student-save-btn" className="btn" style={{ marginTop: '1rem' }} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>

        <section className="panel section" style={{ marginTop: 0 }}>
          <h2 className="h2">Eligible drives</h2>
          {student.eligibleDrives.length
            ? <div className="row" id="student-eligible-drives">{student.eligibleDrives.map((c) => <span key={c} className="badge badge--ok">{c}</span>)}</div>
            : <p className="muted" id="student-eligible-drives">Not eligible for any drive right now.</p>}
          <p className="muted small" style={{ marginTop: '1rem' }}>Preferred roles: {student.roles.join(', ') || 'none'}</p>
        </section>
      </div>

      <section className="panel section">
        <h2 className="h2">Applications</h2>
        <table className="table" id="student-applications-table">
          <thead><tr><th>Company</th><th>Role</th><th>Package</th><th>Interview</th><th>Status</th></tr></thead>
          <tbody>
            {student.applicationList.map((a) => (
              <tr key={a.id} id={`student-app-row-${a.id}`}>
                <td className="company"><Link to={`/admin/drives/${a.driveId}`}>{a.company}</Link></td>
                <td>{a.role}</td>
                <td>{a.packageLpa} LPA</td>
                <td>{a.slot}</td>
                <td><span className={badgeClass(a.status)}>{a.status}</span></td>
              </tr>
            ))}
            {student.applicationList.length === 0 && <tr><td colSpan={5} className="muted" id="student-no-apps">No applications yet.</td></tr>}
          </tbody>
        </table>
      </section>
    </main>
  );
}

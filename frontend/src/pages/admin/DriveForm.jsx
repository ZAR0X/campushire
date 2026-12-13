import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createDrive, getDriveForAdmin, updateDrive } from '../../api/api';
import { BRANCHES, LOCATIONS, ROLES } from '../../mock/data';

const empty = {
  company: '', role: '', type: 'Full-time', packageLpa: '', ctcBase: '', ctcBonus: '',
  minCgpa: '', branches: [], location: '', jobRole: '', deadline: '',
  about: '', responsibilities: '', skills: '', slots: [],
};

// Create a drive (/admin/drives/new) or edit one (/admin/drives/:id/edit).
export default function DriveForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(editing ? null : empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [newSlot, setNewSlot] = useState('');

  useEffect(() => {
    if (!editing) return;
    getDriveForAdmin(id).then((d) => setForm({
      company: d.company, role: d.role, type: d.type, packageLpa: String(d.packageLpa),
      ctcBase: String(d.ctc.base), ctcBonus: String(d.ctc.bonus), minCgpa: String(d.minCgpa),
      branches: d.branches, location: d.location, jobRole: d.jobRole, deadline: d.deadline,
      about: d.about, responsibilities: d.jd.responsibilities.join('\n'), skills: d.jd.skills.join('\n'), slots: d.slots || [],
    })).catch((e) => setMessage(e.message));
  }, [id, editing]);

  if (!form) return <main className="page">{message ? <p className="notice notice--error">{message}</p> : <div className="loader">Loading drive…</div>}</main>;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const err = (key) => errors[key] && <span className="error-text" id={`drive-${key}-error`}>{errors[key]}</span>;
  const cls = (base, key) => `${base}${errors[key] ? ' has-error' : ''}`;

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    setSaving(true);
    try {
      const drive = editing ? await updateDrive(id, form) : await createDrive(form);
      window.alert(editing ? `${drive.company} drive updated.` : `${drive.company} drive posted. Eligible students can apply now.`);
      navigate(`/admin/drives/${drive.id}`);
    } catch (err) {
      setErrors(err.reasons && !Array.isArray(err.reasons) ? err.reasons : {});
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page">
      <Link to={editing ? `/admin/drives/${id}` : '/admin/drives'} id="drive-form-back" className="btn-ghost btn-ghost--sm">← Back</Link>
      <span className="eyebrow" style={{ display: 'flex', marginTop: '1.5rem' }}>{editing ? 'Edit drive' : 'New drive'}</span>
      <h1 className="display" id="drive-form-heading">{editing ? <>Edit <em>{form.company}</em></> : <>Post a <em>drive</em></>}</h1>
      <p className="lead">Students only see this drive as eligible if they meet every criterion below.</p>

      <form id="drive-form" onSubmit={onSubmit} noValidate>
        <section className="panel section">
          <h2 className="h2">Company and role</h2>
          <div className="grid-2">
            <div className="field">
              <label className="label" htmlFor="drive-company">Company name</label>
              <input id="drive-company" className={cls('input', 'company')} value={form.company} onChange={set('company')} />
              {err('company')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-role">Job title</label>
              <input id="drive-role" className={cls('input', 'role')} placeholder="Graduate Engineer Trainee" value={form.role} onChange={set('role')} />
              {err('role')}
            </div>
            <div className="field">
              <span className="label">Job type</span>
              <div className="choices">
                {['Full-time', 'Internship'].map((t) => (
                  <label key={t} className="choice">
                    <input type="radio" name="driveType" id={`drive-type-${t.toLowerCase()}`} value={t} checked={form.type === t} onChange={set('type')} />
                    {t}
                  </label>
                ))}
              </div>
              {err('type')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-job-role">Role category</label>
              <select id="drive-job-role" className={cls('select', 'jobRole')} value={form.jobRole} onChange={set('jobRole')}>
                <option value="">Select category</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {err('jobRole')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-location">Location</label>
              <select id="drive-location" className={cls('select', 'location')} value={form.location} onChange={set('location')}>
                <option value="">Select location</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {err('location')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-deadline">Application deadline</label>
              <input id="drive-deadline" type="date" className={cls('input', 'deadline')} value={form.deadline} onChange={set('deadline')} />
              {err('deadline')}
            </div>
          </div>
        </section>

        <section className="panel section">
          <h2 className="h2">Package</h2>
          <div className="grid-3">
            <div className="field">
              <label className="label" htmlFor="drive-package">Total CTC (LPA)</label>
              <input id="drive-package" type="number" step="0.1" className={cls('input', 'packageLpa')} value={form.packageLpa} onChange={set('packageLpa')} />
              {err('packageLpa')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-ctc-base">Base (LPA)</label>
              <input id="drive-ctc-base" type="number" step="0.1" className="input" value={form.ctcBase} onChange={set('ctcBase')} />
              <span className="help">Leave empty if the whole CTC is base pay.</span>
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-ctc-bonus">Bonus (LPA)</label>
              <input id="drive-ctc-bonus" type="number" step="0.1" className="input" value={form.ctcBonus} onChange={set('ctcBonus')} />
            </div>
          </div>
        </section>

        <section className="panel section">
          <h2 className="h2">Eligibility criteria</h2>
          <div className="grid-2">
            <div className="field">
              <label className="label" htmlFor="drive-min-cgpa">Minimum CGPA</label>
              <input id="drive-min-cgpa" type="number" step="0.01" min="0" max="10" className={cls('input', 'minCgpa')} value={form.minCgpa} onChange={set('minCgpa')} />
              <span className="help">Students below this cannot apply. Students with active backlogs can never apply.</span>
              {err('minCgpa')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-branches">Eligible branches</label>
              <select id="drive-branches" multiple className={cls('select', 'branches')} value={form.branches}
                onChange={(e) => setForm({ ...form, branches: [...e.target.selectedOptions].map((o) => o.value) })}>
                {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <span className="help">Hold Ctrl (Cmd on Mac) to pick more than one.</span>
              {err('branches')}
            </div>
          </div>
        </section>

        <section className="panel section">
          <h2 className="h2">Interview dates</h2>
          <p className="muted small" style={{ marginBottom: '1rem' }}>Students pick one of these dates when they apply.</p>
          <div className="row" style={{ alignItems: 'end' }}>
            <div className="field">
              <label className="label" htmlFor="drive-slot-input">Add a date</label>
              <input id="drive-slot-input" type="date" className="input" value={newSlot} onChange={(e) => setNewSlot(e.target.value)} />
            </div>
            <button type="button" id="drive-slot-add" className="btn-ghost" style={{ minHeight: '3rem' }} disabled={!newSlot}
              onClick={() => { if (!form.slots.includes(newSlot)) setForm({ ...form, slots: [...form.slots, newSlot].sort() }); setNewSlot(''); }}>
              Add date
            </button>
          </div>
          <ul className="chips" id="drive-slot-list">
            {form.slots.map((d) => (
              <li key={d} className="chip" id={`drive-slot-${d}`}>
                {d}
                <button type="button" id={`drive-slot-remove-${d}`} aria-label={`Remove ${d}`}
                  onClick={() => setForm({ ...form, slots: form.slots.filter((x) => x !== d) })}>×</button>
              </li>
            ))}
            {form.slots.length === 0 && <li className="muted small" id="drive-slot-empty">No dates added yet.</li>}
          </ul>
          {err('slots')}
        </section>

        <section className="panel section">
          <h2 className="h2">Job description</h2>
          <div className="grid-2">
            <div className="field span-2">
              <label className="label" htmlFor="drive-about">About the company</label>
              <textarea id="drive-about" rows={3} className={cls('input', 'about')} value={form.about} onChange={set('about')} />
              {err('about')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-responsibilities">Responsibilities</label>
              <textarea id="drive-responsibilities" rows={5} className={cls('input', 'responsibilities')} value={form.responsibilities} onChange={set('responsibilities')} />
              <span className="help">One per line.</span>
              {err('responsibilities')}
            </div>
            <div className="field">
              <label className="label" htmlFor="drive-skills">Skills</label>
              <textarea id="drive-skills" rows={5} className={cls('input', 'skills')} value={form.skills} onChange={set('skills')} />
              <span className="help">One per line.</span>
              {err('skills')}
            </div>
          </div>
        </section>

        {message && <p className="notice notice--error" id="drive-form-error" role="alert" style={{ marginTop: '1.25rem' }}>{message}</p>}

        <div className="row" style={{ marginTop: '1.5rem', justifyContent: 'flex-end' }}>
          <Link to={editing ? `/admin/drives/${id}` : '/admin/drives'} id="drive-form-cancel" className="btn-ghost">Cancel</Link>
          <button type="submit" id="drive-form-submit" className="btn" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Post drive'}
          </button>
        </div>
      </form>
    </main>
  );
}

import { useEffect, useState } from 'react';
import { changePassword, DREAM_FACTOR, getProfile, updateProfile } from '../api/api';
import { ROLES } from '../mock/data';

const emptyPw = { current: '', next: '', confirm: '' };

// The student's own record. Contact details, preferred roles and resume are editable here.
// CGPA and backlogs come from the college; only the placement officer can correct them.
export default function Profile() {
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ phone: '', roles: [], resume: '' });
  const [formErrors, setFormErrors] = useState({});
  const [formMsg, setFormMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState(emptyPw);
  const [pwErrors, setPwErrors] = useState({});
  const [pwMsg, setPwMsg] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  const fill = (s) => { setP(s); setForm({ phone: s.phone || '', roles: s.roles, resume: '' }); };

  useEffect(() => { getProfile().then(fill).catch((e) => setError(e.message)); }, []);

  const onSave = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setFormMsg('');
    setSaving(true);
    try {
      fill(await updateProfile(form));
      setFormMsg('Profile saved.');
    } catch (err) {
      setFormErrors(err.reasons || {});
    } finally {
      setSaving(false);
    }
  };

  const onPassword = async (e) => {
    e.preventDefault();
    setPwErrors({});
    setPwMsg('');
    setPwSaving(true);
    try {
      await changePassword(pw);
      setPw(emptyPw);
      setPwMsg('Password changed. Use the new password next time you log in.');
    } catch (err) {
      setPwErrors(err.reasons || {});
    } finally {
      setPwSaving(false);
    }
  };

  if (error) return <main className="page"><p className="notice notice--error">{error}</p></main>;
  if (!p) return <main className="page"><div className="loader" id="profile-loading">Loading profile…</div></main>;

  const fe = (k) => formErrors[k] && <span className="error-text" id={`profile-${k}-error`}>{formErrors[k]}</span>;
  const pe = (k) => pwErrors[k] && <span className="error-text" id={`pw-${k}-error`}>{pwErrors[k]}</span>;

  const initials = p.name.split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <main className="page">
      <h1 className="display">My profile</h1>
      <p className="lead">Your details as the placement office sees them.</p>

      <div className="profile">
        <aside className="panel profile__card">
          <div className="profile__who">
            <span className="avatar avatar--lg" aria-hidden="true">{initials}</span>
            <div>
              <h2 className="profile__name" id="profile-name">{p.name}</h2>
              <p className="muted small" id="profile-email">{p.email}</p>
            </div>
          </div>
          <dl className="kv">
            <div><dt>Roll number</dt><dd>{p.roll}</dd></div>
            <div><dt>Branch</dt><dd>{p.branch}</dd></div>
            <div><dt>CGPA</dt><dd id="profile-cgpa">{p.cgpa.toFixed(2)}</dd></div>
            <div><dt>Backlogs</dt><dd id="profile-backlogs">{p.backlogs}</dd></div>
            <div><dt>Gender</dt><dd id="profile-gender">{p.gender}</dd></div>
            <div><dt>Accepted offer</dt><dd id="profile-offer">{p.currentOfferLpa != null ? `${p.currentOfferLpa} LPA` : 'None'}</dd></div>
          </dl>
          <p className="help" id="profile-note">
            CGPA and backlogs come from college records. If they are wrong, ask the placement officer to correct them.
          </p>
          <section className="profile__rules">
            <h3 className="profile__sub">Your placement rules</h3>
            <ul className="explain-list" id="profile-rules">
              <li>CGPA must meet the drive's minimum.</li>
              <li>You need 0 active backlogs.</li>
              <li>Your branch must be on the drive's list.</li>
              <li id="profile-dream-rule">
                {p.currentOfferLpa != null
                  ? `You accepted a ${p.currentOfferLpa} LPA offer, so you can apply only to drives of ${+(p.currentOfferLpa * DREAM_FACTOR).toFixed(2)} LPA or more.`
                  : `Once you accept an offer, you can apply only to drives paying at least ${DREAM_FACTOR}× that offer.`}
              </li>
              <li>No two interviews on the same day.</li>
              <li>After withdrawing from a drive you cannot apply to it again.</li>
            </ul>
          </section>
        </aside>

        <div className="profile__forms">
          <form className="panel settings" id="profile-form" onSubmit={onSave} noValidate>
            <header className="settings__head">
              <h2 className="h2">Contact and preferences</h2>
              <p className="muted small">Recruiters see your mobile number and preferred roles.</p>
            </header>
            <div className="settings__body">
              <div className="field">
                <label className="label" htmlFor="profile-phone">Mobile number</label>
                <input id="profile-phone" type="tel" maxLength={10} className={`input${formErrors.phone ? ' has-error' : ''}`} value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} />
                {fe('phone')}
              </div>
              <div className="field">
                <label className="label" htmlFor="profile-roles">Preferred roles</label>
                <select id="profile-roles" multiple className={`select${formErrors.roles ? ' has-error' : ''}`} value={form.roles}
                  onChange={(e) => setForm({ ...form, roles: [...e.target.selectedOptions].map((o) => o.value) })}>
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <span className="help">Hold Ctrl (Cmd on Mac) to pick more than one.</span>
                {fe('roles')}
              </div>
              <div className="field">
                <label className="label" htmlFor="profile-resume">Replace resume (PDF)</label>
                <input id="profile-resume" type="file" className="input" onChange={(e) => setForm({ ...form, resume: e.target.files[0]?.name || '' })} />
                <span className="help" id="profile-resume-current">Current: {p.resume || 'uploaded at registration'}</span>
                {fe('resume')}
              </div>
            </div>
            <footer className="settings__foot">
              {formMsg ? <span className="saved" id="profile-saved">{formMsg}</span> : <span />}
              <button type="submit" id="profile-save-btn" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
            </footer>
          </form>

          <form className="panel settings" id="password-form" onSubmit={onPassword} noValidate>
            <header className="settings__head">
              <h2 className="h2">Password</h2>
              <p className="muted small">At least 8 characters, different from your current password.</p>
            </header>
            <div className="settings__body">
              <div className="field">
                <label className="label" htmlFor="pw-current">Current password</label>
                <input id="pw-current" type="password" className={`input${pwErrors.current ? ' has-error' : ''}`} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
                {pe('current')}
              </div>
              <div className="grid-2">
                <div className="field">
                  <label className="label" htmlFor="pw-next">New password</label>
                  <input id="pw-next" type="password" className={`input${pwErrors.next ? ' has-error' : ''}`} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
                  {pe('next')}
                </div>
                <div className="field">
                  <label className="label" htmlFor="pw-confirm">Confirm new password</label>
                  <input id="pw-confirm" type="password" className={`input${pwErrors.confirm ? ' has-error' : ''}`} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
                  {pe('confirm')}
                </div>
              </div>
            </div>
            <footer className="settings__foot">
              {pwMsg ? <span className="saved" id="pw-changed">{pwMsg}</span> : <span />}
              <button type="submit" id="pw-save-btn" className="btn-ghost" disabled={pwSaving}>{pwSaving ? 'Saving…' : 'Change password'}</button>
            </footer>
          </form>
        </div>
      </div>
    </main>
  );
}

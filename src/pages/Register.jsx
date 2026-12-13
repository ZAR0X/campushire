import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/api';
import { BRANCHES, ROLES } from '../mock/data';
import { Brand } from '../components/Layout';

const empty = {
  name: '', email: '', phone: '', password: '', confirmPassword: '', roll: '', branch: '', gender: '',
  cgpa: '', backlogs: '0', dob: '', roles: [], resumeName: '', terms: false,
};

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    setLoading(true);
    try {
      await register(form);
      window.alert('Registration successful! Please log in.');
      navigate('/login?registered=1');
    } catch (err) {
      setErrors(err.reasons || {});
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const err = (key) => errors[key] && <span className="error-text" id={`${key}-error`}>{errors[key]}</span>;
  const cls = (base, key) => `${base}${errors[key] ? ' has-error' : ''}`;

  return (
    <main className="page">
      <Brand />
      <h1 className="display" id="register-heading">Create your <em>student</em> account</h1>
      <p className="lead">Your CGPA, backlogs and branch decide which drives you can apply to.</p>

      <form className="section panel" id="register-form" onSubmit={onSubmit} noValidate>
        <div className="grid-2">
          <div className="field">
            <label className="label" htmlFor="reg-name">Full name</label>
            <input id="reg-name" name="name" className={cls('input', 'name')} value={form.name} onChange={set('name')} />
            {err('name')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-email">College email</label>
            <input id="reg-email" name="email" type="email" className={cls('input', 'email')} value={form.email} onChange={set('email')} />
            {err('email')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-phone">Mobile number</label>
            <input id="reg-phone" name="phone" type="tel" maxLength={10} className={cls('input', 'phone')} placeholder="9876543210" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} />
            {err('phone')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-password">Password</label>
            <input id="reg-password" name="password" type="password" className={cls('input', 'password')} value={form.password} onChange={set('password')} />
            <span className="help">At least 8 characters.</span>
            {err('password')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-confirm-password">Confirm password</label>
            <input id="reg-confirm-password" name="confirmPassword" type="password" className={cls('input', 'confirmPassword')} value={form.confirmPassword} onChange={set('confirmPassword')} />
            {err('confirmPassword')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-roll">Roll number</label>
            <input id="reg-roll" name="roll" className={cls('input', 'roll')} placeholder="22CSE045" value={form.roll}
              onChange={(e) => setForm({ ...form, roll: e.target.value.toUpperCase() })} />
            {err('roll')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-branch">Branch</label>
            <select id="reg-branch" name="branch" className={cls('select', 'branch')} value={form.branch} onChange={set('branch')}>
              <option value="">Select branch</option>
              {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            {err('branch')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-cgpa">CGPA</label>
            <input id="reg-cgpa" name="cgpa" type="number" step="0.01" min="0" max="10" className={cls('input', 'cgpa')} value={form.cgpa} onChange={set('cgpa')} />
            {err('cgpa')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-backlogs">Active backlogs</label>
            <input id="reg-backlogs" name="backlogs" type="number" min="0" className={cls('input', 'backlogs')} value={form.backlogs} onChange={set('backlogs')} />
            {err('backlogs')}
          </div>
          <div className="field">
            <span className="label" id="gender-label">Gender</span>
            <div className="choices" role="radiogroup" aria-labelledby="gender-label">
              {['Male', 'Female', 'Other'].map((g) => (
                <label key={g} className="choice">
                  <input type="radio" name="gender" id={`gender-${g.toLowerCase()}`} value={g}
                    checked={form.gender === g} onChange={set('gender')} />
                  {g}
                </label>
              ))}
            </div>
            {err('gender')}
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-dob">Date of birth</label>
            <input id="reg-dob" name="dob" type="date" className="input" value={form.dob} onChange={set('dob')} />
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-roles">Preferred roles</label>
            <select id="reg-roles" name="roles" multiple className="select" value={form.roles}
              onChange={(e) => setForm({ ...form, roles: [...e.target.selectedOptions].map((o) => o.value) })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <span className="help">Hold Ctrl (Cmd on Mac) to pick more than one.</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="reg-resume">Resume (PDF)</label>
            <input id="reg-resume" name="resume" type="file" accept=".pdf" className="input"
              onChange={(e) => setForm({ ...form, resumeName: e.target.files[0]?.name || '' })} />
            {form.resumeName && <span className="help" id="resume-file-name">Selected: {form.resumeName}</span>}
          </div>
          <div className="field span-2">
            <label className="row" style={{ gap: '0.625rem' }}>
              <input type="checkbox" id="reg-terms" name="terms" checked={form.terms}
                onChange={(e) => setForm({ ...form, terms: e.target.checked })} />
              I accept the placement rules, including the one-offer and dream offer policy.
            </label>
            {err('terms')}
          </div>
        </div>

        {message && <p className="notice notice--error" id="register-error" role="alert" style={{ marginTop: '1.25rem' }}>{message}</p>}

        <div className="spread" style={{ marginTop: '1.5rem' }}>
          <span className="muted">Already registered? <Link to="/login" id="login-link"><b>Log in</b></Link></span>
          <div className="row">
            <button type="button" id="reg-clear-btn" className="btn-ghost" onClick={() => { setForm(empty); setErrors({}); setMessage(''); }}>Clear form</button>
            <button type="submit" id="register-btn" className="btn" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
          </div>
        </div>
      </form>
    </main>
  );
}

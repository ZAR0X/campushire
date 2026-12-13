import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { login, resetData } from '../api/api';
import { Brand } from '../components/Layout';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(
    params.get('reset') ? 'Demo data was reset.' : params.get('registered') ? 'Account created. Please log in.' : '');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await login(email, password, remember);
      const target = location.state?.from || (session.role === 'admin' ? '/admin' : '/home');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onReset = () => {
    resetData();
    setNotice('Demo data was reset.');
    setError('');
  };

  return (
    <main className="auth">
      <section>
        <Brand />
        <h1 className="display" id="login-heading">Your next offer starts with <em>one</em> click.</h1>
        <p className="lead">See every campus drive, know before you apply whether you are eligible, and track each application to the offer.</p>
        <ul className="auth__points">
          <li><span><b>Eligibility explained.</b> CGPA, backlogs, branch and offer rules, checked before you apply.</span></li>
          <li><span><b>Dream offer rule.</b> Placed students can still apply for a package 1.5× their offer.</span></li>
          <li><span><b>No slot clashes.</b> Two interviews on the same day are blocked.</span></li>
        </ul>
      </section>

      <section className="auth__card panel">
        <h2 className="h2">Log in</h2>
        {notice && <p className="notice notice--ok" id="login-notice" style={{ marginBottom: '1rem' }}>{notice}</p>}
        <form onSubmit={onSubmit} id="login-form" noValidate style={{ display: 'grid', gap: '1rem' }}>
          <div className="field">
            <label className="label" htmlFor="login-email">Email</label>
            <input id="login-email" name="email" type="email" className="input" autoComplete="username"
              placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="login-password">Password</label>
            <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} className="input"
              autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="spread small">
            <label className="row" style={{ gap: '0.5rem' }}>
              <input type="checkbox" id="show-password" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
              Show password
            </label>
            <label className="row" style={{ gap: '0.5rem' }}>
              <input type="checkbox" id="remember-me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember me
            </label>
          </div>
          {error && <p className="notice notice--error" id="login-error" role="alert">{error}</p>}
          <button type="submit" id="login-btn" className="btn btn--block" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <div className="spread small" style={{ marginTop: '1.25rem' }}>
          <span className="muted">New here? <Link to="/register" id="register-link"><b>Create an account</b></Link></span>
          <button type="button" id="reset-data-btn" className="btn-ghost btn-ghost--sm" onClick={onReset}>Reset demo data</button>
        </div>
      </section>
    </main>
  );
}

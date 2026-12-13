import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { login } from '../api/api';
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


  return (
    <main className="login">
      <section className="login__brand" aria-labelledby="login-heading">
        <Brand />
        <div className="login__pitch">
          <h1 className="login__title" id="login-heading">Drive day,<br /><em>without the chaos.</em></h1>
          <p className="login__lead">Live rounds, queues and rooms for every campus drive.</p>
        </div>
      </section>

      <section className="login__panel">
        <div className="login__form">
          <h2 className="login__h2">Log in</h2>
          <p className="muted">Students and placement officers use the same login.</p>

          {notice && <p className="notice notice--ok" id="login-notice">{notice}</p>}
          <form onSubmit={onSubmit} id="login-form" noValidate className="login__fields">
            <div className="field">
              <label className="label" htmlFor="login-email">College email</label>
              <input id="login-email" name="email" type="email" className="input input--lg" autoComplete="username"
                placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label className="label" htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} className="input input--lg"
                autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="spread small">
              <label className="row" style={{ gap: 8 }}>
                <input type="checkbox" id="show-password" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
                Show password
              </label>
              <label className="row" style={{ gap: 8 }}>
                <input type="checkbox" id="remember-me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Remember me
              </label>
            </div>
            {error && <p className="notice notice--error" id="login-error" role="alert">{error}</p>}
            <button type="submit" id="login-btn" className="btn btn--block btn--lg" disabled={loading}>
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="login__register">
            New student? <Link to="/register" id="register-link">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

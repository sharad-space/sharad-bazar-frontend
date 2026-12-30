import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../../services/authService.js';
import './Account.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'We could not sign you in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="account-page">
      <section className="account-card" aria-labelledby="login-title">
        <Link to="/" className="account-brand" aria-label="Sharad Bazar home">
          <span className="account-brand-icon">S</span>
          <span>Sharad<span className="account-brand-accent">Bazar</span></span>
        </Link>
        <p className="account-kicker">WELCOME BACK</p>
        <h1 id="login-title">Login to your account</h1>
        <p className="account-subtitle">Sign in to discover great deals and shop with ease.</p>

        <form className="account-form" onSubmit={handleSubmit}>
          <div className="account-field">
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="account-field">
            <label htmlFor="login-password">Password</label>
            <div className="account-password-wrap">
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
              <button className="account-visibility" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <div className="account-options">
            <label className="account-check"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label>
            <a href="mailto:support@sharadbazar.com?subject=Password%20help">Forgot password?</a>
          </div>
          {error && <p className="account-message" role="alert">{error}</p>}
          {success && <p className="account-message account-message-success" role="status">{success}</p>}
          {location.state?.registrationSuccess && <p className="account-message account-message-success" role="status">{location.state.registrationSuccess}</p>}
          <button className="account-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Login'}</button>
        </form>
        <p className="account-footer">New to Sharad Bazar? <Link to="/register">Create an account</Link></p>
        <p className="account-secure">Your account details are kept secure.</p>
      </section>
    </main>
  );
}

export default Login;

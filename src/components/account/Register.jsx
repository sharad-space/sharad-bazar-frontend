import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/authService.js';
import './Account.css';

function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,72}$/.test(form.password)) {
      setError('Password must be 12–72 characters and include lowercase, uppercase, number and special character.');
      return;
    }
    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the terms and conditions to continue.');
      return;
    }
    setLoading(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phoneNumber: `+91${form.mobile}`,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      navigate('/login', { replace: true, state: { registrationSuccess: 'Your account was created successfully. Please log in.' } });
    } catch (requestError) {
      setError(requestError.message || 'We could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="account-page account-page-register">
      <section className="account-card account-card-register" aria-labelledby="register-title">
        <Link to="/" className="account-brand" aria-label="Sharad Bazar home">
          <span className="account-brand-icon">S</span>
          <span>Sharad<span className="account-brand-accent">Bazar</span></span>
        </Link>
        <p className="account-kicker">JOIN OUR COMMUNITY</p>
        <h1 id="register-title">Create your account</h1>
        <p className="account-subtitle">A few details to get your Sharad Bazar shopping started.</p>

        <form className="account-form" onSubmit={handleSubmit}>
          <div className="account-field">
            <label htmlFor="register-name">Full name</label>
            <input id="register-name" name="fullName" type="text" autoComplete="name" placeholder="Enter your full name" value={form.fullName} onChange={updateField} minLength={2} required />
          </div>
          <div className="account-field">
            <label htmlFor="register-email">Email address</label>
            <input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={updateField} required />
          </div>
          <div className="account-field">
            <label htmlFor="register-mobile">Mobile number</label>
            <div className="account-mobile-wrap"><span aria-hidden="true">+91</span><input id="register-mobile" name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" value={form.mobile} onChange={(event) => setForm((current) => ({ ...current, mobile: event.target.value.replace(/\D/g, '').slice(0, 10) }))} pattern="[0-9]{10}" title="Enter a 10-digit mobile number" required /></div>
          </div>
          <div className="account-field">
            <label htmlFor="register-password">Password</label>
            <div className="account-password-wrap">
              <input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 12 characters" value={form.password} onChange={updateField} minLength={12} maxLength={72} required />
              <button className="account-visibility" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}>{showPassword ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <div className="account-field">
            <label htmlFor="register-confirm">Confirm password</label>
            <input id="register-confirm" name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" value={form.confirmPassword} onChange={updateField} minLength={8} required />
          </div>
          <label className="account-check account-terms"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} /> <span>I agree to the <a href="mailto:support@sharadbazar.com?subject=Terms%20and%20conditions">terms and conditions</a>.</span></label>
          {error && <p className="account-message" role="alert">{error}</p>}
          <button className="account-submit" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="account-footer">Already have an account? <Link to="/login">Login</Link></p>
        <p className="account-secure">Your account details are kept secure.</p>
      </section>
    </main>
  );
}

export default Register;

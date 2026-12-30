import { useState } from 'react';
import api from '../../services/api.js';

function ChangePassword({ onUnauthorized }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [visibleFields, setVisibleFields] = useState({});

  const toggleVisibility = (field) => {
    setVisibleFields((current) => ({ ...current, [field]: !current[field] }));
  };

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(form.newPassword)) {
      setError('New password must be 8–72 characters and include uppercase, lowercase, a number, and a special character.');
      return;
    }
    if (form.newPassword !== form.confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const response = await api.put('/api/v1/users/change-password', form);
      setMessage(response.data.message || 'Password changed successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      else if (requestError.response?.status === 403) setError('You do not have permission to change this password.');
      else setError(requestError.response?.data?.message || Object.values(requestError.response?.data?.errors || {}).join(' ') || 'Unable to change your password.');
    } finally { setBusy(false); }
  };

  return <div className="dashboard-content"><div className="dashboard-section-heading"><div><p className="dashboard-eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2><p>Choose a strong password you do not use elsewhere.</p></div></div><section className="dashboard-panel dashboard-password-panel">{message && <p className="dashboard-alert dashboard-alert-success" role="status">{message}</p>}{error && <p className="dashboard-alert" role="alert">{error}</p>}<form className="dashboard-password-form" onSubmit={submit}>
    <label>Current password<div className="dashboard-password-input-wrap"><input type={visibleFields.currentPassword ? 'text' : 'password'} name="currentPassword" autoComplete="current-password" value={form.currentPassword} onChange={update} required /><button className="dashboard-password-visibility" type="button" onClick={() => toggleVisibility('currentPassword')} aria-label={visibleFields.currentPassword ? 'Hide current password' : 'Show current password'}>{visibleFields.currentPassword ? 'Hide' : 'Show'}</button></div></label>
    <label>New password<div className="dashboard-password-input-wrap"><input type={visibleFields.newPassword ? 'text' : 'password'} name="newPassword" autoComplete="new-password" minLength={8} maxLength={72} value={form.newPassword} onChange={update} required /><button className="dashboard-password-visibility" type="button" onClick={() => toggleVisibility('newPassword')} aria-label={visibleFields.newPassword ? 'Hide new password' : 'Show new password'}>{visibleFields.newPassword ? 'Hide' : 'Show'}</button></div><small>At least 8 characters, including uppercase, lowercase, number and special character.</small></label>
    <label>Confirm new password<div className="dashboard-password-input-wrap"><input type={visibleFields.confirmNewPassword ? 'text' : 'password'} name="confirmNewPassword" autoComplete="new-password" value={form.confirmNewPassword} onChange={update} required /><button className="dashboard-password-visibility" type="button" onClick={() => toggleVisibility('confirmNewPassword')} aria-label={visibleFields.confirmNewPassword ? 'Hide confirmation password' : 'Show confirmation password'}>{visibleFields.confirmNewPassword ? 'Hide' : 'Show'}</button></div></label>
    <button className="dashboard-primary-button" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
  </form></section></div>;
}

export default ChangePassword;

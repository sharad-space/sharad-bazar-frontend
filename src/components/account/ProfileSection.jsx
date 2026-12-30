import { useState } from 'react';
import api from '../../services/api.js';

function ProfileSection({ profile, onProfileUpdated, onUnauthorized }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name || '');
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const saveProfile = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const response = await api.put('/api/v1/users/profile', { name, phoneNumber });
      onProfileUpdated(response.data.data);
      setEditing(false);
      setMessage('Your profile was updated.');
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      else if (requestError.response?.status === 403) setError('You do not have permission to update this profile.');
      else setError(requestError.response?.data?.message || 'Unable to update your profile. Please check your details and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dashboard-content">
      <div className="dashboard-section-heading"><div><p className="dashboard-eyebrow">YOUR DETAILS</p><h2>My profile</h2><p>Keep your account information up to date.</p></div><button className="dashboard-primary-button" onClick={() => { if (!editing) { setName(profile.name || ''); setPhoneNumber(profile.phoneNumber || ''); } setEditing((value) => !value); setError(''); setMessage(''); }}>{editing ? 'Cancel editing' : 'Edit profile'}</button></div>
      <section className="dashboard-panel">
        {message && <p className="dashboard-alert dashboard-alert-success" role="status">{message}</p>}
        {error && <p className="dashboard-alert" role="alert">{error}</p>}
        {editing ? (
          <form className="dashboard-form-grid" onSubmit={saveProfile}>
            <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required /></label>
            <label>Email address<input value={profile.email || ''} readOnly aria-readonly="true" /><small>Email cannot be changed here.</small></label>
            <label>Phone number<input value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} maxLength={20} pattern="\+?[1-9][0-9]{7,14}" title="Enter a valid international phone number" required /></label>
            <div className="dashboard-form-actions"><button className="dashboard-primary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
          </form>
        ) : (
          <dl className="dashboard-detail-grid">
            <div><dt>Customer ID</dt><dd>#{profile.id}</dd></div>
            <div><dt>Full name</dt><dd>{profile.name || '—'}</dd></div>
            <div><dt>Email address</dt><dd>{profile.email || '—'}</dd></div>
            <div><dt>Phone number</dt><dd>{profile.phoneNumber || '—'}</dd></div>
            <div><dt>Account role</dt><dd><span className="dashboard-role-badge">{profile.role || 'CUSTOMER'}</span></dd></div>
          </dl>
        )}
      </section>
    </div>
  );
}

export default ProfileSection;

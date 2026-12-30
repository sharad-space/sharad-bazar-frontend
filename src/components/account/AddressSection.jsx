import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api.js';

const EMPTY_ADDRESS = {
  fullName: '',
  phoneNumber: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  addressType: 'HOME',
  defaultAddress: false,
};

function addressRequestBody(address, defaultAddress = address.defaultAddress) {
  return {
    fullName: address.fullName,
    phoneNumber: address.phoneNumber,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 || null,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    addressType: address.addressType,
    defaultAddress,
  };
}

function getAddressErrorMessage(error, action) {
  const status = error.response?.status;
  const body = error.response?.data;
  if (status === 401) return 'Your session has expired. Please log in again.';
  if (status === 403) return 'You do not have permission to manage these addresses.';
  if (status === 404) return 'This address could not be found. It may have been removed.';
  if (status === 409) return body?.message || 'This address conflicts with another saved address.';
  if (body?.errors && typeof body.errors === 'object') {
    return Object.entries(body.errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join(' ');
  }
  if (body?.message) return body.message;
  if (!error.response) return 'Cannot reach Sharad Bazar. Check the server connection and try again.';
  return `Unable to ${action}. Please review the address details and try again.`;
}

function AddressSection({ onUnauthorized }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [busy, setBusy] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refreshAddresses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/v1/users/addresses');
      setAddresses(response.data.data || []);
      return true;
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      setError(getAddressErrorMessage(requestError, 'load your addresses'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    let active = true;
    const fetchAddresses = async () => {
      try {
        const response = await api.get('/api/v1/users/addresses');
        if (active) setAddresses(response.data.data || []);
      } catch (requestError) {
        if (!active) return;
        if (requestError.response?.status === 401) onUnauthorized();
        setError(getAddressErrorMessage(requestError, 'load your addresses'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchAddresses();
    return () => { active = false; };
  }, [onUnauthorized]);

  const openNewAddress = () => {
    setForm({ ...EMPTY_ADDRESS });
    setEditingId(null);
    setFormOpen(true);
    setError('');
    setMessage('');
  };

  const startEdit = async (addressId) => {
    setError('');
    setMessage('');
    setBusyAddressId(addressId);
    try {
      const response = await api.get(`/api/v1/users/addresses/${addressId}`);
      setForm({ ...EMPTY_ADDRESS, ...response.data.data, addressLine2: response.data.data.addressLine2 || '' });
      setEditingId(addressId);
      setFormOpen(true);
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      setError(getAddressErrorMessage(requestError, 'load this address'));
    } finally {
      setBusyAddressId(null);
    }
  };

  const submitAddress = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.put(`/api/v1/users/addresses/${editingId}`, addressRequestBody(form));
      } else {
        await api.post('/api/v1/users/addresses', addressRequestBody(form, Boolean(form.defaultAddress)));
      }
      setFormOpen(false);
      setEditingId(null);
      setForm({ ...EMPTY_ADDRESS });
      setMessage(editingId ? 'Address updated successfully.' : 'Address added successfully.');
      await refreshAddresses();
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      setError(getAddressErrorMessage(requestError, 'save this address'));
    } finally {
      setBusy(false);
    }
  };

  const setDefaultAddress = async (address) => {
    setBusyAddressId(address.id);
    setError('');
    setMessage('');
    try {
      await api.put(
        `/api/v1/users/addresses/${address.id}`,
        addressRequestBody(address, true),
      );
      setMessage('Default address updated successfully.');
      await refreshAddresses();
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      setError(getAddressErrorMessage(requestError, 'set the default address'));
    } finally {
      setBusyAddressId(null);
    }
  };

  const deleteAddress = async () => {
    if (!deleteTarget) return;
    const addressId = deleteTarget.id;
    setBusyAddressId(addressId);
    setError('');
    setMessage('');
    try {
      await api.delete(`/api/v1/users/addresses/${addressId}`);
      setDeleteTarget(null);
      setMessage('Address deleted successfully.');
      await refreshAddresses();
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      setDeleteTarget(null);
      setError(getAddressErrorMessage(requestError, 'delete this address'));
    } finally {
      setBusyAddressId(null);
    }
  };

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const cancelForm = () => {
    setForm({ ...EMPTY_ADDRESS });
    setEditingId(null);
    setFormOpen(false);
    setError('');
  };

  return (
    <div className="dashboard-content">
      <div className="dashboard-section-heading">
        <div>
          <p className="dashboard-eyebrow">DELIVERY DETAILS</p>
          <h2>Manage addresses</h2>
          <p>Save and update the addresses connected to your account.</p>
        </div>
        <button className="dashboard-primary-button" type="button" onClick={openNewAddress}>
          + Add new address
        </button>
      </div>

      {message && <p className="dashboard-alert dashboard-alert-success" role="status">{message}</p>}
      {error && <p className="dashboard-alert" role="alert">{error}</p>}

      {formOpen && (
        <section className="dashboard-panel address-editor" aria-labelledby="address-form-title">
          <div className="address-form-heading">
            <div>
              <p className="dashboard-eyebrow">ADDRESS DETAILS</p>
              <h3 id="address-form-title">{editingId ? 'Edit address' : 'Add a new address'}</h3>
            </div>
            <button className="dashboard-text-button" type="button" onClick={cancelForm}>Cancel</button>
          </div>
          <form className="dashboard-form-grid" onSubmit={submitAddress}>
            <label>Full name<input name="fullName" value={form.fullName} onChange={updateField} maxLength={100} autoComplete="name" required /></label>
            <label>Phone number<input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={updateField} maxLength={20} pattern="\+?[1-9][0-9]{7,14}" title="Enter a valid international phone number" autoComplete="tel" required /></label>
            <label className="dashboard-field-wide">Address line 1<input name="addressLine1" value={form.addressLine1} onChange={updateField} maxLength={255} autoComplete="address-line1" required /></label>
            <label className="dashboard-field-wide">Address line 2 <span className="optional-label">(optional)</span><input name="addressLine2" value={form.addressLine2 || ''} onChange={updateField} maxLength={255} autoComplete="address-line2" /></label>
            <label>City<input name="city" value={form.city} onChange={updateField} maxLength={100} autoComplete="address-level2" required /></label>
            <label>State<input name="state" value={form.state} onChange={updateField} maxLength={100} autoComplete="address-level1" required /></label>
            <label>Postal code<input name="postalCode" value={form.postalCode} onChange={updateField} maxLength={10} autoComplete="postal-code" required /></label>
            <label>Country<input name="country" value={form.country} onChange={updateField} maxLength={100} autoComplete="country-name" required /></label>
            <label>Address type<select name="addressType" value={form.addressType} onChange={updateField} required><option value="HOME">Home</option><option value="OFFICE">Office</option><option value="OTHER">Other</option></select></label>
            <label className="dashboard-checkbox"><input name="defaultAddress" type="checkbox" checked={Boolean(form.defaultAddress)} onChange={updateField} /> Set as default address</label>
            <div className="dashboard-form-actions">
              <button className="dashboard-primary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save address' : 'Add address'}</button>
              <button className="dashboard-secondary-button" type="button" onClick={cancelForm} disabled={busy}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <div className="dashboard-loading" role="status">Loading your addresses…</div>
      ) : addresses.length === 0 ? (
        <div className="dashboard-empty">
          <span aria-hidden="true">⌖</span>
          <h3>No saved addresses yet</h3>
          <p>Add a delivery address to make future orders easier.</p>
          <button className="dashboard-primary-button" type="button" onClick={openNewAddress}>Add your first address</button>
        </div>
      ) : (
        <div className="dashboard-address-grid">
          {addresses.map((address) => (
            <article className="dashboard-panel dashboard-address-card" key={address.id}>
              <div className="dashboard-address-card-heading">
                <span className="dashboard-address-type">{address.addressType}</span>
                {address.defaultAddress && <span className="dashboard-default-badge">Default</span>}
              </div>
              <h3>{address.fullName}</h3>
              <p>{address.phoneNumber}</p>
              <p>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
              <p>{address.city}, {address.state} {address.postalCode}</p>
              <p>{address.country}</p>
              <div className="dashboard-card-actions address-card-actions">
                {!address.defaultAddress && <button className="dashboard-text-button address-default-action" type="button" disabled={busyAddressId === address.id} onClick={() => setDefaultAddress(address)}>{busyAddressId === address.id ? 'Updating…' : 'Set as default'}</button>}
                <button className="dashboard-text-button" type="button" disabled={busyAddressId === address.id} onClick={() => startEdit(address.id)}>{busyAddressId === address.id ? 'Loading…' : 'Edit'}</button>
                <button className="dashboard-text-button dashboard-danger-button" type="button" disabled={busyAddressId === address.id} onClick={() => setDeleteTarget(address)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="address-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && busyAddressId !== deleteTarget.id) setDeleteTarget(null); }}>
          <section className="address-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-address-title" aria-describedby="delete-address-description">
            <span className="address-dialog-icon" aria-hidden="true">!</span>
            <h3 id="delete-address-title">Delete this address?</h3>
            <p id="delete-address-description">The address for {deleteTarget.fullName} will be permanently removed from your saved addresses.</p>
            {error && <p className="dashboard-alert" role="alert">{error}</p>}
            <div className="address-dialog-actions">
              <button className="dashboard-secondary-button" type="button" onClick={() => setDeleteTarget(null)} disabled={busyAddressId === deleteTarget.id}>Keep address</button>
              <button className="address-confirm-delete" type="button" onClick={deleteAddress} disabled={busyAddressId === deleteTarget.id}>{busyAddressId === deleteTarget.id ? 'Deleting…' : 'Delete address'}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AddressSection;

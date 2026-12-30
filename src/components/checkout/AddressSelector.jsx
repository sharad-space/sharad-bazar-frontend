import { useState } from 'react';
import api from '../../services/api.js';

const EMPTY_ADDRESS = {
  fullName: '', phoneNumber: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', country: '', addressType: 'HOME', defaultAddress: false,
};

function addressRequestBody(address) {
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
    defaultAddress: Boolean(address.defaultAddress),
  };
}

function AddressSelector({ addresses, selectedId, onSelect, onRefresh, onUnauthorized, localMode = false, onAddAddress, onEditAddress }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const openNew = () => { setEditingId(null); setForm({ ...EMPTY_ADDRESS }); setError(''); setFormOpen(true); };
  const openEdit = (address) => { setEditingId(address.id); setForm({ ...EMPTY_ADDRESS, ...address, addressLine2: address.addressLine2 || '' }); setError(''); setFormOpen(true); };
  const updateField = (event) => { const { name, value, checked, type } = event.target; setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value })); };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (localMode) {
        if (editingId) onEditAddress?.(editingId, addressRequestBody(form));
        else onAddAddress?.(addressRequestBody(form));
      } else {
        if (editingId) await api.put(`/api/v1/users/addresses/${editingId}`, addressRequestBody(form));
        else await api.post('/api/v1/users/addresses', addressRequestBody(form));
        await onRefresh?.();
      }
      setFormOpen(false);
      setEditingId(null);
      setForm({ ...EMPTY_ADDRESS });
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized?.();
      setError(requestError.response?.data?.message || 'Unable to save this address. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <section className="checkout-panel">
      <div className="checkout-panel-heading"><span>1</span><div><p>DELIVERY ADDRESS</p><h2>Select where to deliver</h2></div></div>
      {addresses.length === 0 ? (
        <div className="checkout-address-empty"><strong>No saved addresses</strong><p>Add a delivery address to continue.</p></div>
      ) : (
        <div className="checkout-address-grid">
          {addresses.map((address) => (
            <article key={address.id} className={`checkout-address-card ${Number(selectedId) === Number(address.id) ? 'selected' : ''}`}>
              <label>
                <input type="radio" name="deliveryAddress" checked={Number(selectedId) === Number(address.id)} onChange={() => onSelect(address.id)} />
                <span className="checkout-address-card-top"><span className="checkout-address-type">{address.addressType || 'HOME'}</span>{address.defaultAddress && <span className="checkout-default-badge">Default</span>}</span>
                <strong>{address.fullName}</strong>
                <span>{address.phoneNumber}</span>
                <span>{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</span>
                <span>{address.city}, {address.state} {address.postalCode}</span>
                <span>{address.country}</span>
              </label>
              <button type="button" className="checkout-edit-address" onClick={() => openEdit(address)}>Edit address</button>
            </article>
          ))}
        </div>
      )}
      <button type="button" className="checkout-add-address" onClick={openNew}>+ Add a new address</button>

      {formOpen && (
        <div className="checkout-address-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setFormOpen(false); }}>
          <section className="checkout-address-editor" role="dialog" aria-modal="true" aria-labelledby="checkout-address-title">
            <div className="checkout-address-editor-heading"><div><p>ADDRESS DETAILS</p><h3 id="checkout-address-title">{editingId ? 'Edit address' : 'Add new address'}</h3></div><button type="button" onClick={() => setFormOpen(false)} disabled={busy}>Close</button></div>
            {error && <p className="checkout-validation-error" role="alert">{error}</p>}
            <form className="checkout-address-form" onSubmit={submit}>
              <label>Full name<input name="fullName" value={form.fullName} onChange={updateField} maxLength={100} required /></label>
              <label>Phone number<input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={updateField} maxLength={20} pattern="\+?[1-9][0-9]{7,14}" required /></label>
              <label className="wide">Address line 1<input name="addressLine1" value={form.addressLine1} onChange={updateField} maxLength={255} required /></label>
              <label className="wide">Address line 2<input name="addressLine2" value={form.addressLine2} onChange={updateField} maxLength={255} /></label>
              <label>City<input name="city" value={form.city} onChange={updateField} maxLength={100} required /></label>
              <label>State<input name="state" value={form.state} onChange={updateField} maxLength={100} required /></label>
              <label>Postal code<input name="postalCode" value={form.postalCode} onChange={updateField} maxLength={10} required /></label>
              <label>Country<input name="country" value={form.country} onChange={updateField} maxLength={100} required /></label>
              <label>Address type<select name="addressType" value={form.addressType} onChange={updateField}><option value="HOME">Home</option><option value="OFFICE">Office</option><option value="OTHER">Other</option></select></label>
              <label className="checkout-address-checkbox"><input name="defaultAddress" type="checkbox" checked={Boolean(form.defaultAddress)} onChange={updateField} />Set as default address</label>
              <div className="checkout-address-form-actions wide"><button type="submit" className="checkout-primary-button" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save address' : 'Add address'}</button><button type="button" className="checkout-secondary-button" onClick={() => setFormOpen(false)} disabled={busy}>Cancel</button></div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
export default AddressSelector;

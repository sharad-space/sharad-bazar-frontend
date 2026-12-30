import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { getCart } from '../../services/cartService.js';
import AddressSelector from './AddressSelector.jsx';
import OrderSummary from './OrderSummary.jsx';
import PaymentMethodSelector from './PaymentMethodSelector.jsx';
import validateCheckout from './CheckoutValidation.jsx';
import './Checkout.css';

function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placeMessage, setPlaceMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState([]);
  const [couponCode, setCouponCode] = useState('');

  const handleUnauthorized = useCallback(() => navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } }), [navigate]);

  const refreshAddresses = async () => {
    const response = await api.get('/api/v1/users/addresses');
    const items = response.data.data || [];
    setAddresses(items);
    if (!selectedAddressId) {
      const defaultAddress = items.find((address) => address.defaultAddress);
      setSelectedAddressId(defaultAddress?.id || items[0]?.id || null);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [cartResult, addressResponse] = await Promise.all([getCart(), api.get('/api/v1/users/addresses')]);
        if (!active) return;
        setCart(cartResult);
        const items = addressResponse.data.data || [];
        setAddresses(items);
        const defaultAddress = items.find((address) => address.defaultAddress);
        setSelectedAddressId(defaultAddress?.id || items[0]?.id || null);
      } catch (requestError) {
        if (!active) return;
        if (requestError.response?.status === 401) handleUnauthorized();
        else setError(requestError.response?.data?.message || 'Unable to load checkout details. Please try again.');
      } finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, [handleUnauthorized]);

  const placeOrder = () => {
    setPlaceMessage('');
    const errors = validateCheckout(selectedAddressId, paymentMethod);
    setValidationErrors(errors);
    if (errors.length === 0) setPlaceMessage('Order placement will be available after backend integration.');
  };

  const selectedAddress = addresses.find((address) => Number(address.id) === Number(selectedAddressId));
  const items = cart?.items || [];

  return (
    <main className="checkout-page">
      <header className="checkout-header"><Link className="checkout-brand" to="/"><span>S</span><strong>Sharad<span>Bazar</span></strong></Link><Link className="checkout-back-cart" to="/cart">← Back to cart</Link></header>
      <div className="checkout-progress" aria-label="Checkout progress"><span className="active"><b>1</b>Address</span><i /><span className="active"><b>2</b>Review</span><i /><span><b>3</b>Payment</span></div>
      {loading ? <div className="checkout-loading" role="status">Loading checkout…</div> : error ? <div className="checkout-load-error" role="alert"><h1>Checkout unavailable</h1><p>{error}</p><button type="button" onClick={() => window.location.reload()}>Try again</button></div> : items.length === 0 ? <div className="checkout-load-error"><h1>Your cart is empty</h1><p>Add products before continuing to checkout.</p><Link to="/products">Explore products</Link></div> : (
        <div className="checkout-layout">
          <div className="checkout-main">
            <AddressSelector addresses={addresses} selectedId={selectedAddressId} onSelect={setSelectedAddressId} onRefresh={refreshAddresses} onUnauthorized={handleUnauthorized} />
            <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

            <section className="checkout-panel checkout-review">
              <div className="checkout-panel-heading"><span>4</span><div><p>FINAL REVIEW</p><h2>Review your order</h2></div></div>
              <div className="checkout-review-grid">
                <div><p>Delivery address</p>{selectedAddress ? <><strong>{selectedAddress.fullName}</strong><span>{selectedAddress.addressLine1}{selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}</span><span>{selectedAddress.city}, {selectedAddress.state} {selectedAddress.postalCode}</span></> : <span>Select a delivery address</span>}</div>
                <div><p>Payment method</p><strong>{paymentMethod === 'RAZORPAY' ? 'Razorpay / Online Payment' : 'Cash on Delivery'}</strong><span>{paymentMethod === 'RAZORPAY' ? 'Online payment processing is pending integration.' : 'Pay at the time of delivery.'}</span></div>
              </div>
              {validationErrors.length > 0 && <div className="checkout-validation-errors" role="alert">{validationErrors.map((message) => <p key={message}>{message}</p>)}</div>}
              {placeMessage && <p className="checkout-place-message" role="status">{placeMessage}</p>}
              <button type="button" className="checkout-place-order" onClick={placeOrder}>Place Order</button>
            </section>
          </div>
          <OrderSummary cart={cart} couponCode={couponCode} onRemoveCoupon={() => setCouponCode('')} />
        </div>
      )}
    </main>
  );
}
export default Checkout;

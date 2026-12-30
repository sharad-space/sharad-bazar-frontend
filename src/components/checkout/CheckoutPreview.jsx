import { useState } from 'react';
import { Link } from 'react-router-dom';
import heroImage from '../../assets/hero.png';
import AddressSelector from './AddressSelector.jsx';
import OrderSummary from './OrderSummary.jsx';
import PaymentMethodSelector from './PaymentMethodSelector.jsx';
import validateCheckout from './CheckoutValidation.jsx';
import './Checkout.css';

const DEMO_ADDRESSES = [
  {
    id: 101,
    fullName: 'Demo Customer',
    phoneNumber: '+919876543210',
    addressLine1: '12 Market Road',
    addressLine2: 'Near Central Park',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    postalCode: '226001',
    country: 'India',
    addressType: 'HOME',
    defaultAddress: true,
  },
  {
    id: 102,
    fullName: 'Demo Customer',
    phoneNumber: '+919876543211',
    addressLine1: '48 Business Avenue',
    addressLine2: '3rd Floor',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    postalCode: '226010',
    country: 'India',
    addressType: 'OFFICE',
    defaultAddress: false,
  },
];

const DEMO_CART = {
  items: [
    {
      productId: 201,
      productName: 'Smartphone Starter Edition',
      sku: 'DEMO-PHONE-201',
      quantity: 1,
      imageUrl: heroImage,
      unitPrice: 12499,
      mrp: 14999,
      itemTotal: 12499,
      availableStock: 5,
    },
    {
      productId: 202,
      productName: 'Wireless Headphones',
      sku: 'DEMO-AUDIO-202',
      quantity: 2,
      imageUrl: '/vite.svg',
      unitPrice: 2499,
      mrp: 2999,
      itemTotal: 4998,
      availableStock: 8,
    },
  ],
  totalUniqueItems: 2,
  totalQuantity: 3,
  subtotal: 17497,
  totalDiscount: 2499,
  couponDiscount: 0,
  shippingCharge: 99,
  shippingDiscount: 99,
  grandTotal: 14997,
};

function CheckoutPreview() {
  const [addresses, setAddresses] = useState(DEMO_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(101);
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [validationErrors, setValidationErrors] = useState([]);
  const [placeMessage, setPlaceMessage] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');

  const addAddress = (address) => {
    const nextAddress = { ...address, id: Date.now(), defaultAddress: Boolean(address.defaultAddress) };
    setAddresses((current) => {
      const normalized = nextAddress.defaultAddress ? current.map((item) => ({ ...item, defaultAddress: false })) : current;
      return [...normalized, nextAddress];
    });
    setSelectedAddressId(nextAddress.id);
  };

  const editAddress = (addressId, address) => {
    setAddresses((current) => {
      const normalized = address.defaultAddress ? current.map((item) => ({ ...item, defaultAddress: false })) : current;
      return normalized.map((item) => item.id === addressId ? { ...item, ...address } : item);
    });
  };

  const submitCoupon = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setCouponCode('');
      setCouponMessage('Enter a coupon code to continue.');
      return;
    }
    setCouponCode(trimmed);
    setCouponMessage('Demo coupon preview only. Backend validation is not available in preview mode.');
  };

  const removeCoupon = () => {
    setCouponCode('');
    setCouponMessage('Coupon cleared.');
  };

  const placeOrder = () => {
    setPlaceMessage('');
    const errors = validateCheckout(selectedAddressId, paymentMethod);
    setValidationErrors(errors);
    if (errors.length === 0) {
      setPlaceMessage('Demo preview: order placement is disabled. No order will be created and no payment will be processed.');
    }
  };

  const selectedAddress = addresses.find((address) => Number(address.id) === Number(selectedAddressId));

  return (
    <main className="checkout-page">
      <div className="checkout-preview-banner" role="status"><strong>DEVELOPMENT PREVIEW</strong><span>Demo data only — no backend calls or real payments.</span></div>
      <header className="checkout-header"><Link className="checkout-brand" to="/"><span>S</span><strong>Sharad<span>Bazar</span></strong></Link><Link className="checkout-back-cart" to="/cart">← Back to cart</Link></header>
      <div className="checkout-progress" aria-label="Checkout progress"><span className="active"><b>1</b>Address</span><i /><span className="active"><b>2</b>Review</span><i /><span><b>3</b>Payment</span></div>
      <div className="checkout-layout">
        <div className="checkout-main">
          <AddressSelector
            addresses={addresses}
            selectedId={selectedAddressId}
            onSelect={setSelectedAddressId}
            localMode
            onAddAddress={addAddress}
            onEditAddress={editAddress}
          />
          <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />

          <section className="checkout-panel checkout-review">
            <div className="checkout-panel-heading"><span>4</span><div><p>FINAL REVIEW</p><h2>Review your demo order</h2></div></div>
            <div className="checkout-review-grid">
              <div><p>Delivery address</p>{selectedAddress ? <><strong>{selectedAddress.fullName}</strong><span>{selectedAddress.addressLine1}{selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}</span><span>{selectedAddress.city}, {selectedAddress.state} {selectedAddress.postalCode}</span></> : <span>Select a delivery address</span>}</div>
              <div><p>Payment method</p><strong>{paymentMethod === 'RAZORPAY' ? 'Razorpay / Online Payment' : 'Cash on Delivery'}</strong><span>Demo selection — no payment processing.</span></div>
            </div>
            {validationErrors.length > 0 && <div className="checkout-validation-errors" role="alert">{validationErrors.map((message) => <p key={message}>{message}</p>)}</div>}
            {placeMessage && <p className="checkout-place-message" role="status">{placeMessage}</p>}
            <button type="button" className="checkout-place-order" onClick={placeOrder}>Place Order</button>
          </section>
        </div>
        <OrderSummary
          cart={DEMO_CART}
          couponCode={couponCode}
          onRemoveCoupon={removeCoupon}
          couponInput={couponInput}
          onCouponInputChange={setCouponInput}
          couponMessage={couponMessage}
          onCouponSubmit={submitCoupon}
        />
      </div>
    </main>
  );
}
export default CheckoutPreview;

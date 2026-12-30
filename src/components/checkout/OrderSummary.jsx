import { useState } from 'react';
import ProductImage from '../products/ProductImage.jsx';

function money(value) {
  if (value === null || value === undefined || value === '') return 'Unavailable';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
}

function OrderSummary({ cart, couponCode, onRemoveCoupon, couponInput: controlledCouponInput, onCouponInputChange, couponMessage: controlledCouponMessage, onCouponSubmit }) {
  const [internalCouponInput, setInternalCouponInput] = useState('');
  const [internalCouponMessage, setInternalCouponMessage] = useState('');
  const couponInput = controlledCouponInput ?? internalCouponInput;
  const couponMessage = controlledCouponMessage ?? internalCouponMessage;
  const setCouponInput = onCouponInputChange || setInternalCouponInput;
  const items = cart?.items || [];

  const submitCoupon = (event) => {
    event.preventDefault();
    if (onCouponSubmit) onCouponSubmit(couponInput);
    else setInternalCouponMessage(couponInput.trim() ? 'Coupon validation will be available after backend integration.' : 'Enter a coupon code to continue.');
  };

  const removeCoupon = () => {
    setCouponInput('');
    setInternalCouponMessage('');
    onRemoveCoupon?.();
  };
  const valueOrUnavailable = (value) => value === null || value === undefined ? 'Unavailable' : money(value);

  return (
    <aside className="checkout-summary" aria-label="Order summary">
      <div className="checkout-summary-heading"><div><p>YOUR ORDER</p><h2>Order summary</h2></div><span>{cart?.totalQuantity || 0} items</span></div>
      <div className="checkout-summary-items">
        {items.map((item) => (
          <article className="checkout-summary-item" key={item.productId}>
            <div className="checkout-summary-image"><ProductImage src={item.imageUrl} alt={item.productName} /></div>
            <div className="checkout-summary-product"><strong>{item.productName}</strong><span>SKU: {item.sku || 'Unavailable'}</span><small>Qty: {item.quantity}</small></div>
            <div className="checkout-summary-price"><strong>{money(item.unitPrice)}</strong>{Number(item.mrp) > Number(item.unitPrice) && <del>{money(item.mrp)}</del>}</div>
          </article>
        ))}
      </div>

      <div className="checkout-coupon">
        <label htmlFor="checkout-coupon">Coupon code</label>
        <form onSubmit={submitCoupon}>
          <input id="checkout-coupon" type="text" value={couponInput} onChange={(event) => { setCouponInput(event.target.value); setInternalCouponMessage(''); }} placeholder="Enter coupon code" />
          <button type="submit">Apply</button>
        </form>
        {couponMessage && <p role="status">{couponMessage}</p>}
        {couponCode && <div className="checkout-applied-coupon"><span>Applied: {couponCode}</span><button type="button" onClick={removeCoupon}>Remove</button></div>}
        <p>Coupon validation will be available after backend integration.</p>
      </div>

      <div className="checkout-price-lines">
        <div><span>Subtotal</span><strong>{valueOrUnavailable(cart?.subtotal)}</strong></div>
        <div><span>Product discount</span><strong>{cart?.totalDiscount !== null && cart?.totalDiscount !== undefined ? `−${money(cart.totalDiscount)}` : 'Unavailable'}</strong></div>
        <div><span>Coupon discount</span><strong>{cart?.couponDiscount !== null && cart?.couponDiscount !== undefined ? `−${money(cart.couponDiscount)}` : 'Unavailable'}</strong></div>
        <div><span>Shipping charge</span><strong>{cart?.shippingCharge !== null && cart?.shippingCharge !== undefined ? money(cart.shippingCharge) : 'Unavailable'}</strong></div>
        <div><span>Shipping discount</span><strong>{cart?.shippingDiscount !== null && cart?.shippingDiscount !== undefined ? `−${money(cart.shippingDiscount)}` : 'Unavailable'}</strong></div>
      </div>
      <div className="checkout-grand-total"><span>Grand total</span><strong>{valueOrUnavailable(cart?.grandTotal)}</strong></div>
    </aside>
  );
}
export default OrderSummary;

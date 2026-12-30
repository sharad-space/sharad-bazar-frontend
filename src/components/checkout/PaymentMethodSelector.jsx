function PaymentMethodSelector({ value, onChange }) {
  return (
    <section className="checkout-panel">
      <div className="checkout-panel-heading"><span>3</span><div><p>PAYMENT METHOD</p><h2>Choose how to pay</h2></div></div>
      <div className="payment-method-grid" role="radiogroup" aria-label="Payment method">
        <label className={`payment-method-card ${value === 'CASH_ON_DELIVERY' ? 'selected' : ''}`}>
          <input type="radio" name="paymentMethod" value="CASH_ON_DELIVERY" checked={value === 'CASH_ON_DELIVERY'} onChange={() => onChange('CASH_ON_DELIVERY')} />
          <span className="payment-method-icon" aria-hidden="true">₹</span>
          <span><strong>Cash on Delivery</strong><small>Pay when your order is delivered.</small></span>
          <span className="payment-method-check" aria-hidden="true">✓</span>
        </label>
        <label className={`payment-method-card ${value === 'RAZORPAY' ? 'selected' : ''}`}>
          <input type="radio" name="paymentMethod" value="RAZORPAY" checked={value === 'RAZORPAY'} onChange={() => onChange('RAZORPAY')} />
          <span className="payment-method-icon razorpay" aria-hidden="true">R</span>
          <span><strong>Razorpay / Online Payment</strong><small>Cards, UPI and supported online payment methods.</small></span>
          <span className="payment-method-check" aria-hidden="true">✓</span>
        </label>
      </div>
      <p className="payment-integration-note">Payment processing will be enabled after backend integration. Selecting a method does not create an order or charge you.</p>
    </section>
  );
}
export default PaymentMethodSelector;

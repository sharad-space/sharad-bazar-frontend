import { Link } from 'react-router-dom';
import './PaymentResult.css';

function PaymentFailure() {
  return (
    <main className="payment-result-page"><section className="payment-result-card failure" role="alert">
      <span className="payment-result-icon" aria-hidden="true">!</span>
      <p className="payment-result-kicker">PAYMENT STATUS</p>
      <h1>Payment failed</h1>
      <p>This is a prepared status screen. Payment processing will begin after backend integration. No payment result has been recorded.</p>
      <div className="payment-result-actions"><Link to="/checkout">Return to checkout</Link><Link to="/cart">Back to cart</Link></div>
    </section></main>
  );
}
export default PaymentFailure;

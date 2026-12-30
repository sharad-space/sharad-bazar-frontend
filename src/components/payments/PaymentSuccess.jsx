import { Link } from 'react-router-dom';
import './PaymentResult.css';

function PaymentSuccess() {
  return (
    <main className="payment-result-page"><section className="payment-result-card success" role="status">
      <span className="payment-result-icon" aria-hidden="true">✓</span>
      <p className="payment-result-kicker">PAYMENT STATUS</p>
      <h1>Payment status unavailable</h1>
      <p>Payment processing and confirmation are not enabled yet. No payment result has been recorded.</p>
      <div className="payment-result-actions"><Link to="/products">Continue shopping</Link><Link to="/account/orders">View orders</Link></div>
    </section></main>
  );
}
export default PaymentSuccess;

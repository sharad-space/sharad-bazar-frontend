import { Link } from 'react-router-dom';
import './PaymentResult.css';

function PaymentPending() {
  return (
    <main className="payment-result-page"><section className="payment-result-card pending" role="status">
      <span className="payment-result-icon" aria-hidden="true">···</span>
      <p className="payment-result-kicker">PAYMENT STATUS</p>
      <h1>Payment pending</h1>
      <p>This screen is ready for future payment-status updates. No live payment is currently being processed.</p>
      <div className="payment-result-actions"><Link to="/account/orders">Check orders</Link><Link to="/products">Continue shopping</Link></div>
    </section></main>
  );
}
export default PaymentPending;

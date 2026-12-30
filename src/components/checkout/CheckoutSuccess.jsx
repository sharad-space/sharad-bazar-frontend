import { Link } from 'react-router-dom';
import './Checkout.css';

function CheckoutSuccess() {
  return (
    <main className="checkout-result-page"><section className="checkout-result-card" role="status">
      <span className="checkout-result-icon" aria-hidden="true">✓</span>
      <p className="checkout-result-kicker">ORDER STATUS</p>
      <h1>Order confirmation unavailable</h1>
      <p>No order has been placed. Order confirmation will become available after backend integration.</p>
      <div className="checkout-result-actions"><Link to="/products">Continue shopping</Link><Link to="/account/orders">View orders</Link></div>
    </section></main>
  );
}
export default CheckoutSuccess;

import { Link } from 'react-router-dom';
import './OrderStatus.css';

function OrderEmptyState({ compact = false }) {
  return (
    <section className={`order-empty-state ${compact ? 'compact' : ''}`}>
      <span className="order-empty-icon" aria-hidden="true">▤</span>
      <h2>No orders available</h2>
      <p>{compact ? 'Order history will appear here after backend integration.' : 'You have no order history yet. When orders are available, they will be displayed here.'}</p>
      <Link className="order-primary-link" to="/products">Continue shopping</Link>
    </section>
  );
}

export default OrderEmptyState;

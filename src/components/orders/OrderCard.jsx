import { Link } from 'react-router-dom';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge.jsx';
import './OrderHistory.css';

function money(value) {
  if (value === null || value === undefined || value === '') return 'Unavailable';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
}

function OrderCard({ order }) {
  const summary = order.items?.map((item) => item.productName).filter(Boolean).join(', ');
  return (
    <article className="order-card">
      <header className="order-card-header"><div><strong>Order {order.orderNumber || 'number unavailable'}</strong><span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Date unavailable'}</span></div><div><OrderStatusBadge status={order.orderStatus} /></div></header>
      <div className="order-card-body"><div className="order-card-summary"><strong>{summary || 'Product summary unavailable'}</strong><span>Payment: {order.paymentMethod || 'Unavailable'}</span><PaymentStatusBadge status={order.paymentStatus} /></div><div className="order-card-meta"><strong>{money(order.totalAmount)}</strong><span>{order.items?.length || 0} items</span></div></div>
      <footer className="order-card-actions"><Link to={`/account/orders/${order.id}`} state={{ order }}>View details</Link></footer>
    </article>
  );
}
export default OrderCard;

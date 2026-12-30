import './OrderStatus.css';

const ORDER_STATUSES = new Set(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']);
const PAYMENT_STATUSES = new Set(['PENDING', 'PAID', 'FAILED', 'REFUNDED']);

export function OrderStatusBadge({ status }) {
  const normalized = String(status || 'PENDING').toUpperCase();
  const value = ORDER_STATUSES.has(normalized) ? normalized : 'PENDING';
  return <span className={`order-status-badge order-status-${value.toLowerCase()}`}>{value}</span>;
}

export function PaymentStatusBadge({ status }) {
  const normalized = String(status || 'PENDING').toUpperCase();
  const value = PAYMENT_STATUSES.has(normalized) ? normalized : 'PENDING';
  return <span className={`payment-status-badge payment-status-${value.toLowerCase()}`}>{value}</span>;
}

export default OrderStatusBadge;

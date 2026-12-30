import { Link, useLocation, useParams } from 'react-router-dom';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderStatusBadge.jsx';
import './OrderHistory.css';

function money(value) {
  if (value === null || value === undefined || value === '') return 'Unavailable';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value));
}

function OrderDetails() {
  const { orderId } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <main className="order-details-page"><div className="order-details-wrap">
      <header className="order-details-header"><div><p className="dashboard-eyebrow">ORDER DETAILS</p><h1>{order?.orderNumber ? `Order ${order.orderNumber}` : `Order ${orderId}`}</h1></div><Link to="/account/orders">← Back to orders</Link></header>
      {!order ? (
        <section className="order-details-panel"><h2>Order information unavailable</h2><p>Real order data is not loaded yet. Order details and cancellation will be available after backend integration.</p></section>
      ) : (
        <div className="order-details-grid">
          <div>
            <section className="order-details-panel"><h2>Order status</h2><OrderStatusBadge status={order.orderStatus} /><div className="order-details-timeline"><div><span />PENDING</div><div><span />CONFIRMED</div><div><span />PROCESSING</div><div><span />SHIPPED</div><div><span />DELIVERED</div></div></section>
            <section className="order-details-panel" style={{ marginTop: 18 }}><h2>Delivery address</h2>{order.shippingFullName ? <p>{order.shippingFullName}<br />{order.shippingAddressLine1}{order.shippingAddressLine2 ? `, ${order.shippingAddressLine2}` : ''}<br />{order.shippingCity}, {order.shippingState} {order.shippingPostalCode}<br />{order.shippingCountry}</p> : <p>Address unavailable</p>}</section>
            <section className="order-details-panel" style={{ marginTop: 18 }}><h2>Products</h2>{order.items?.length ? order.items.map((item) => <p key={item.id || item.productId}>{item.productName || 'Product unavailable'} · Qty: {item.quantity ?? 'Unavailable'} · {money(item.unitPrice)}</p>) : <p>Product information unavailable</p>}</section>
            <section className="order-cancellation"><strong>Cancellation</strong><p>Order cancellation will be enabled after backend integration.</p><button type="button" disabled>Cancel order</button></section>
          </div>
          <aside className="order-details-panel"><h2>Payment and summary</h2><p>Method: {order.paymentMethod || 'Unavailable'}</p><p>Status: <PaymentStatusBadge status={order.paymentStatus} /></p><p>Subtotal: {money(order.subtotal)}</p><p>Discount: {money(order.discountAmount)}</p><p>Shipping: {money(order.deliveryCharge)}</p><p>Tax: {money(order.taxAmount)}</p><p><strong>Total: {money(order.totalAmount)}</strong></p></aside>
        </div>
      )}
    </div></main>
  );
}
export default OrderDetails;

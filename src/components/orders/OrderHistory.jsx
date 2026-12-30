import { useState } from 'react';
import OrderCard from './OrderCard.jsx';
import OrderEmptyState from './OrderEmptyState.jsx';
import './OrderHistory.css';

function OrderHistory() {
  const [orders] = useState([]);
  return (
    <div className="order-history-page">
      <div className="order-history-heading"><div><p className="dashboard-eyebrow">PURCHASES</p><h1>My orders</h1><p>Review order history and delivery progress.</p></div></div>
      {orders.length === 0 ? <OrderEmptyState compact /> : <div className="order-history-list">{orders.map((order) => <OrderCard key={order.id} order={order} />)}</div>}
    </div>
  );
}
export default OrderHistory;

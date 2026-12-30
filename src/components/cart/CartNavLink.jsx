import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAccessToken } from '../../services/api.js';
import { getCurrentSession } from '../../services/authService.js';
import { getCartCount } from '../../services/cartService.js';
import './CartNavLink.css';

function CartNavLink() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    const loadCount = async () => {
      if (!getAccessToken() || getCurrentSession()?.role !== 'CUSTOMER') {
        if (active) setCount(0);
        return;
      }
      try {
        const response = await getCartCount();
        if (active) setCount(response?.totalQuantity || 0);
      } catch {
        if (active) setCount(0);
      }
    };
    const refresh = () => { loadCount(); };
    loadCount();
    window.addEventListener('cart:updated', refresh);
    window.addEventListener('auth:unauthorized', refresh);
    return () => {
      active = false;
      window.removeEventListener('cart:updated', refresh);
      window.removeEventListener('auth:unauthorized', refresh);
    };
  }, []);

  return (
    <Link className="cart-nav-link" to="/cart" aria-label={`Shopping cart, ${count} items`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /></svg>
      <span>Cart</span>
      <span className="cart-nav-count" aria-live="polite">{count}</span>
    </Link>
  );
}

export default CartNavLink;

import { useEffect, useState } from 'react';
import api from '../../services/api.js';

function WishlistSection({ onUnauthorized }) {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWishlist = async () => {
    try {
      const [wishlistResponse, countResponse] = await Promise.all([api.get('/api/v1/wishlist'), api.get('/api/v1/wishlist/count')]);
      setError('');
      setItems(wishlistResponse.data.data || []);
      setCount(countResponse.data.data?.count ?? null);
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      else if (requestError.response?.status === 403) setError('Wishlist access is available to customer accounts.');
      else setError(requestError.response?.data?.message || 'Unable to load your wishlist.');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    const fetchWishlist = async () => {
      try {
        const [wishlistResponse, countResponse] = await Promise.all([api.get('/api/v1/wishlist'), api.get('/api/v1/wishlist/count')]);
        if (!active) return;
        setItems(wishlistResponse.data.data || []);
        setCount(countResponse.data.data?.count ?? null);
        setError('');
      } catch (requestError) {
        if (!active) return;
        if (requestError.response?.status === 401) onUnauthorized();
        else if (requestError.response?.status === 403) setError('Wishlist access is available to customer accounts.');
        else setError(requestError.response?.data?.message || 'Unable to load your wishlist.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchWishlist();
    return () => { active = false; };
  }, [onUnauthorized]);

  const removeItem = async (productId) => {
    setError('');
    try {
      await api.delete(`/api/v1/wishlist/items/${productId}`);
      setItems((current) => current.filter((item) => item.productId !== productId));
      setCount((current) => current === null ? null : Math.max(0, current - 1));
    } catch (requestError) {
      if (requestError.response?.status === 401) onUnauthorized();
      else if (requestError.response?.status === 403) setError('Wishlist access is available to customer accounts.');
      else setError(requestError.response?.data?.message || 'Unable to remove this item.');
    }
  };

  return (
    <div className="dashboard-content">
      <div className="dashboard-section-heading"><div><p className="dashboard-eyebrow">SAVED FOR LATER</p><h2>My wishlist</h2><p>{count === null ? 'Your favorite products in one place.' : `${count} saved ${count === 1 ? 'item' : 'items'}.`}</p></div><button className="dashboard-secondary-button" onClick={loadWishlist} disabled={loading}>Refresh</button></div>
      {error && <p className="dashboard-alert" role="alert">{error}</p>}
      {loading ? <div className="dashboard-loading">Loading your wishlist…</div> : items.length === 0 ? <div className="dashboard-empty"><span>♡</span><h3>Your wishlist is empty</h3><p>Products you save will appear here.</p></div> : <div className="dashboard-wishlist-grid">{items.map((item) => <article className="dashboard-panel dashboard-wishlist-card" key={item.id}>
        <div className="dashboard-product-image">{item.mainImageUrl ? <img src={item.mainImageUrl} alt={item.productName} /> : <span aria-hidden="true">▧</span>}</div>
        <div className="dashboard-product-details"><p className="dashboard-product-brand">{item.brand || 'Sharad Bazar'}</p><h3>{item.productName}</h3><strong className="dashboard-product-price">₹{Number(item.price).toLocaleString('en-IN')}</strong><span className={item.stockQuantity > 0 && item.active ? 'dashboard-stock-available' : 'dashboard-stock-unavailable'}>{item.stockQuantity > 0 && item.active ? `In stock · ${item.stockQuantity} available` : 'Currently unavailable'}</span></div>
        <button className="dashboard-remove-button" onClick={() => removeItem(item.productId)} aria-label={`Remove ${item.productName} from wishlist`}>Remove</button>
      </article>)}</div>}
    </div>
  );
}

export default WishlistSection;

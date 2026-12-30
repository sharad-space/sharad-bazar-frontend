import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clearCart, getCart, removeCartItem, updateCartItemQuantity } from '../../services/cartService.js';
import ProductImage from '../products/ProductImage.jsx';
import CartNavLink from './CartNavLink.jsx';
import './ShoppingCart.css';

function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function getCartError(error, action) {
  const status = error.response?.status;
  const message = error.response?.data?.message;
  if (status === 401) return 'Your session expired. Please log in again.';
  if (status === 403) return 'Only customer accounts can access a shopping cart.';
  if (status === 404) return 'This cart item could not be found. Your cart may have changed.';
  if (status === 409) return message || 'The requested quantity is not available in stock.';
  if (message) return message;
  if (!error.response) return 'Cannot reach Sharad Bazar. Check the server connection and try again.';
  return `Unable to ${action}. Please try again.`;
}

function ShoppingCart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [busyProductId, setBusyProductId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await getCart();
        if (active) {
          setCart(result);
          setLoadError('');
        }
      } catch (requestError) {
        if (active) setLoadError(getCartError(requestError, 'load your cart'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [reloadKey]);

  const changeQuantity = async (item, quantity) => {
    if (quantity < 1 || quantity > item.availableStock || busyProductId !== null) return;
    setBusyProductId(item.productId);
    setActionError('');
    setMessage('');
    try {
      const updated = await updateCartItemQuantity(item.productId, quantity);
      setCart(updated);
    } catch (requestError) {
      setActionError(getCartError(requestError, 'update the item quantity'));
    } finally {
      setBusyProductId(null);
    }
  };

  const removeItem = async (item) => {
    setBusyProductId(item.productId);
    setActionError('');
    setMessage('');
    try {
      await removeCartItem(item.productId);
      setCart((current) => ({ ...current, items: current.items.filter((entry) => entry.productId !== item.productId) }));
      setMessage(`${item.productName} was removed from your cart.`);
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setActionError(getCartError(requestError, 'remove this item'));
      setLoading(true);
      setReloadKey((value) => value + 1);
    } finally {
      setBusyProductId(null);
    }
  };

  const emptyCart = async () => {
    setBusyProductId('clear');
    setActionError('');
    setMessage('');
    try {
      await clearCart();
      setConfirmClear(false);
      setMessage('Your cart has been cleared.');
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      setActionError(getCartError(requestError, 'clear your cart'));
    } finally {
      setBusyProductId(null);
    }
  };

  const items = cart?.items || [];

  return (
    <main className="shopping-cart-page">
      <header className="store-header cart-page-header">
        <Link to="/" className="store-brand"><span className="store-brand-icon">S</span><span>Sharad<span>Bazar</span></span></Link>
        <nav className="store-header-links" aria-label="Store navigation"><Link to="/">Home</Link><Link to="/products">Continue shopping</Link><CartNavLink /></nav>
      </header>

      <div className="shopping-cart-content">
        <div className="shopping-cart-heading"><div><p className="cart-eyebrow">YOUR SHOPPING BAG</p><h1>Shopping cart</h1><p>Review your items before continuing.</p></div>{!loading && items.length > 0 && <button className="cart-clear-button" type="button" onClick={() => setConfirmClear(true)} disabled={busyProductId !== null}>Clear cart</button>}</div>
        {actionError && <p className="cart-alert" role="alert">{actionError}</p>}
        {message && <p className="cart-success" role="status">{message}</p>}

        {loading ? (
          <div className="cart-loading" role="status">Loading your cart…</div>
        ) : loadError ? (
          <div className="cart-empty-state" role="alert"><h2>We couldn’t load your cart</h2><p>{loadError}</p><button type="button" onClick={() => { setLoading(true); setReloadKey((value) => value + 1); }}>Try again</button></div>
        ) : items.length === 0 ? (
          <section className="cart-empty-state">
            <svg viewBox="0 0 120 100" aria-hidden="true"><path d="M13 18h12l11 49a8 8 0 0 0 8 6h47a8 8 0 0 0 8-6l9-34H32" /><circle cx="48" cy="87" r="5" /><circle cx="87" cy="87" r="5" /><path d="M51 42h24M63 30v24" /></svg>
            <h2>Your cart is empty</h2><p>Browse the catalog and add something you like.</p><Link to="/products" className="cart-primary-button">Explore products</Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-panel" aria-label="Items in your cart">
              <div className="cart-items-header"><span>{cart.totalUniqueItems} {cart.totalUniqueItems === 1 ? 'product' : 'products'} · {cart.totalQuantity} {cart.totalQuantity === 1 ? 'item' : 'items'}</span></div>
              {items.map((item) => (
                <article className="cart-item-row" key={item.productId}>
                  <Link to={`/products/${item.productId}`} className="cart-item-image"><ProductImage src={item.imageUrl} alt={item.productName} /></Link>
                  <div className="cart-item-info">
                    <Link to={`/products/${item.productId}`} className="cart-item-name">{item.productName}</Link>
                    <span className="cart-item-sku">SKU: {item.sku}</span>
                    <div className="cart-item-prices"><strong>{money(item.unitPrice)}</strong>{Number(item.mrp) > Number(item.unitPrice) && <del>{money(item.mrp)}</del>}</div>
                    <span className={`cart-stock ${item.availableStock > 0 ? '' : 'out-of-stock'}`}>{item.availableStock > 0 ? `${item.availableStock} available` : 'Currently unavailable'}</span>
                  </div>
                  <div className="cart-item-quantity"><span>Quantity</span><div className="cart-quantity-control"><button type="button" aria-label={`Decrease ${item.productName} quantity`} onClick={() => changeQuantity(item, item.quantity - 1)} disabled={busyProductId !== null || item.quantity <= 1}>−</button><output aria-label="Quantity">{item.quantity}</output><button type="button" aria-label={`Increase ${item.productName} quantity`} onClick={() => changeQuantity(item, item.quantity + 1)} disabled={busyProductId !== null || item.quantity >= item.availableStock}>+</button></div><button type="button" className="cart-remove-button" onClick={() => removeItem(item)} disabled={busyProductId !== null}>{busyProductId === item.productId ? 'Updating…' : 'Remove'}</button></div>
                  <div className="cart-item-subtotal"><span>Item subtotal</span><strong>{money(item.itemTotal)}</strong></div>
                </article>
              ))}
            </section>

            <aside className="cart-summary-panel" aria-label="Order summary">
              <h2>Order summary</h2>
              <div className="cart-summary-line"><span>Subtotal</span><strong>{money(cart.subtotal)}</strong></div>
              {Number(cart.totalDiscount) > 0 && <div className="cart-summary-line cart-discount-line"><span>Product savings</span><strong>−{money(cart.totalDiscount)}</strong></div>}
              {Number(cart.couponDiscount) > 0 && <div className="cart-summary-line cart-discount-line"><span>Coupon savings</span><strong>−{money(cart.couponDiscount)}</strong></div>}
              {Number(cart.shippingCharge) > 0 && <div className="cart-summary-line"><span>Shipping</span><strong>{money(cart.shippingCharge)}</strong></div>}
              {Number(cart.shippingDiscount) > 0 && <div className="cart-summary-line cart-discount-line"><span>Shipping discount</span><strong>−{money(cart.shippingDiscount)}</strong></div>}
              <div className="cart-summary-total"><span>Total</span><strong>{money(cart.grandTotal)}</strong></div>
              <Link className="cart-checkout-button" to="/checkout">Proceed to Checkout</Link>
              <p className="cart-checkout-note">Continue to delivery and payment review.</p>
              <Link to="/products" className="cart-continue-link">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>

      {confirmClear && <div className="cart-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && busyProductId !== 'clear') setConfirmClear(false); }}><section className="cart-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-cart-title"><h2 id="clear-cart-title">Clear your cart?</h2><p>All products will be removed from your cart.</p><div><button type="button" className="cart-dialog-cancel" onClick={() => setConfirmClear(false)} disabled={busyProductId === 'clear'}>Keep items</button><button type="button" className="cart-dialog-confirm" onClick={emptyCart} disabled={busyProductId === 'clear'}>{busyProductId === 'clear' ? 'Clearing…' : 'Clear cart'}</button></div></section></div>}
    </main>
  );
}

export default ShoppingCart;

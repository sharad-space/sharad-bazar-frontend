
import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import api, { getAccessToken } from './services/api.js';
import { getCurrentSession } from './services/authService.js';
import { getProducts, getProductErrorMessage } from './services/productService.js';
import { addCartItem } from './services/cartService.js';
import Login from './components/account/Login.jsx';
import Register from './components/account/Register.jsx';
import AccountDashboard from './components/account/AccountDashboard.jsx';
import ProtectedRoute from './components/account/ProtectedRoute.jsx';
import ProductListing from './components/products/ProductListing.jsx';
import ProductDetails from './components/products/ProductDetails.jsx';
import AdminRoute from './components/admin/AdminRoute.jsx';
import AdminProductImages from './components/admin/AdminProductImages.jsx';
import ShoppingCart from './components/cart/ShoppingCart.jsx';
import CartNavLink from './components/cart/CartNavLink.jsx';
import ProductImage from './components/products/ProductImage.jsx';
import Checkout from './components/checkout/Checkout.jsx';
import CheckoutSuccess from './components/checkout/CheckoutSuccess.jsx';
import CheckoutPreview from './components/checkout/CheckoutPreview.jsx';
import OrderDetails from './components/orders/OrderDetails.jsx';
import OrderConfirmation from './components/orders/OrderConfirmation.jsx';
import PaymentSuccess from './components/payments/PaymentSuccess.jsx';
import PaymentFailure from './components/payments/PaymentFailure.jsx';
import PaymentPending from './components/payments/PaymentPending.jsx';
import './App.css';

const categories = [
  { name: 'Electronics', icon: '📱' },
  { name: 'Fashion', icon: '👕' },
  { name: 'Home & Kitchen', icon: '🏠' },
  { name: 'Beauty', icon: '✨' },
  { name: 'Grocery', icon: '🥑' },
  { name: 'Footwear', icon: '👟' },
];

function HomePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [cartActionMessage, setCartActionMessage] = useState('');
  const [cartActionError, setCartActionError] = useState('');
  const [addingProductId, setAddingProductId] = useState(null);
  const [customerName, setCustomerName] = useState(() => getCurrentSession()?.email || '');
  const navigate = useNavigate();
  const currentSession = getCurrentSession();

  const submitProductSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/products?keyword=${encodeURIComponent(query)}` : '/products');
  };

  useEffect(() => {
    let active = true;
    const session = getCurrentSession();
    if (!session) {
      return () => { active = false; };
    }

    api.get('/api/v1/users/profile')
      .then((response) => {
        if (active) setCustomerName(response.data.data?.name || session.email);
      })
      .catch(() => {
        if (active && !getCurrentSession()) setCustomerName('');
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    getProducts({ page: 0, size: 8, sortBy: 'createdAt', direction: 'desc' })
      .then((result) => {
        if (active) setProducts(Array.isArray(result?.content) ? result.content : []);
      })
      .catch((requestError) => {
        if (active) setProductsError(getProductErrorMessage(requestError, 'Unable to load featured products.'));
      })
      .finally(() => { if (active) setProductsLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
          category === 'All' || product.categoryName === category;

      const searchMatch = product.name
          .toLowerCase()
          .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [products, search, category]);

  const handleAddToCart = async (product) => {
    setCartActionMessage('');
    setCartActionError('');
    if (!getAccessToken()) {
      setCartActionError('Please log in with a customer account to add products to your cart.');
      return;
    }
    setAddingProductId(product.id);
    try {
      await addCartItem(product.id, 1);
      setCartActionMessage(product.name + ' was added to your cart.');
    } catch (requestError) {
      setCartActionError(getProductErrorMessage(requestError, 'Unable to add this product to your cart.'));
    } finally {
      setAddingProductId(null);
    }
  };

  return (
      <div className="app">

        <div className="top-strip">
          Welcome to SharadBazar.com | Your Everyday Shopping Destination
        </div>

        <header className="header">

          <a href="#home" className="brand">
            <span className="brand-icon">S</span>
            <span>
            Sharad<span className="highlight">Bazar</span>
          </span>
          </a>

          <form className="search-box" onSubmit={submitProductSearch}>
            <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" aria-label="Search products">⌕</button>
          </form>

          <div className="header-actions">
            {currentSession?.role === 'ADMIN' ? <Link to="/admin/products/images">Admin products</Link> : <Link to="/account">👤 {customerName || 'Account'}</Link>}
            <CartNavLink />
          </div>

        </header>

        <nav className="navbar">
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <Link to="/products">Products</Link>
          <a href="#offers">Offers</a>
          <a href="#footer">Contact</a>
        </nav>

        <main>

          <section className="hero" id="home">

            <div className="hero-content">

            <span className="eyebrow">
              BIG SHOPPING FESTIVAL
            </span>

              <h1>
                Everything You Love,
                <span>At One Place.</span>
              </h1>

              <p>
                Discover amazing products, exciting deals and great prices.
                Shopping made simple with SharadBazar.
              </p>

              <Link to="/products" className="primary-button">
                Explore Products →
              </Link>

            </div>

            <div className="hero-image">
              <div className="hero-circle">
                🛍️
              </div>

              <div className="discount">
                <strong>UP TO</strong>
                <b>50% OFF</b>
                <small>Special Offers</small>
              </div>
            </div>

          </section>

          <section className="benefits">
            <div>🚚 <span>Fast Delivery</span></div>
            <div>🔒 <span>Secure Shopping</span></div>
            <div>💯 <span>Quality Products</span></div>
            <div>🎧 <span>Customer Support</span></div>
          </section>

          <section className="section" id="categories">

            <div className="section-heading">
              <div>
                <span className="eyebrow">EXPLORE OUR STORE</span>
                <h2>Shop by Category</h2>
              </div>

              <Link className="text-button" to="/products">Browse all products →</Link>
            </div>

            <div className="category-grid">

              {categories.map((item) => (
                  <button
                      key={item.name}
                      className={`category-card ${
                          category === item.name ? 'active' : ''
                      }`}
                      onClick={() => setCategory(item.name)}
                  >
                    <span>{item.icon}</span>
                    <strong>{item.name}</strong>
                  </button>
              ))}

            </div>

          </section>

          <section className="section" id="products">

            <div className="section-heading">
              <div>
                <span className="eyebrow">HANDPICKED FOR YOU</span>
                <h2>Featured Products</h2>
              </div>

              <button
                  className="text-button"
                  onClick={() => setCategory('All')}
              >
                View All →
              </button>
            </div>

            <div className="filters">

              {['All', 'Electronics', 'Fashion', 'Footwear'].map((item) => (
                  <button
                      key={item}
                      className={category === item ? 'selected' : ''}
                      onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
              ))}

            </div>

            <div className="product-grid">
              {cartActionMessage && <p className="empty-message" role="status">{cartActionMessage}</p>}
              {cartActionError && <p className="empty-message" role="alert">{cartActionError} <Link to="/login">Log in</Link></p>}
              {productsLoading ? (
                <p className="empty-message" role="status">Loading products…</p>
              ) : productsError ? (
                <p className="empty-message" role="alert">{productsError}</p>
              ) : filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                      <article className="product-card" key={product.id}>

                        <Link className="product-image" to={'/products/' + product.id}>
                          <ProductImage src={product.mainImageUrl || product.images?.find((image) => image.primaryImage)?.imageUrl || product.images?.[0]?.imageUrl} alt={product.name} />

                          <span className="product-label">
                      Popular
                    </span>
                        </Link>

                        <div className="product-info">

                          <small>{product.categoryName || 'Collection'}</small>

                          <h3><Link to={'/products/' + product.id}>{product.name}</Link></h3>

                          <div className="price">
                            <strong>
                              ₹{Number(product.price).toLocaleString('en-IN')}
                            </strong>

                            <del>
                              ₹{Number(product.mrp).toLocaleString('en-IN')}
                            </del>
                          </div>

                          <button className="cart-button" disabled={addingProductId === product.id || product.stockQuantity < 1} onClick={() => handleAddToCart(product)}>
                            {addingProductId === product.id ? 'Adding…' : product.stockQuantity < 1 ? 'Out of stock' : '+ Add to Cart'}
                          </button>

                        </div>

                      </article>
                  ))
              ) : (
                  <p className="empty-message">
                    No products found. Try another search.
                  </p>
              )}

            </div>

          </section>

          <section className="bottom-banner" id="offers">

            <div>
            <span className="eyebrow">
              SHOP SMART. SHOP EASY.
            </span>

              <h2>
                Your Favourite Products Are Just a Click Away.
              </h2>

              <p>
                Discover more products at SharadBazar.
              </p>
            </div>

            <a href="#products" className="primary-button">
              Start Shopping →
            </a>

          </section>

        </main>

        <footer className="footer" id="footer">

          <div className="footer-grid">

            <div>
              <div className="footer-brand">
                Sharad<span>Bazar</span>
              </div>

              <p>
                Your trusted destination for everyday shopping.
              </p>
            </div>

            <div>
              <h3>Quick Links</h3>
              <a href="#home">Home</a>
              <a href="#categories">Categories</a>
              <a href="#products">Products</a>
            </div>

            <div>
              <h3>Customer Care</h3>
              <a href="#footer">Contact Us</a>
              <a href="#footer">Help & Support</a>
              <a href="#footer">Return Policy</a>
            </div>

            <div id="account">
              <h3>My Account</h3>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
              <Link to="/cart">My Cart</Link>
            </div>

          </div>

          <div className="copyright">
            © 2026 SharadBazar.com. All rights reserved.
          </div>

        </footer>

      </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductListing />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/admin/products/images" element={<AdminRoute><AdminProductImages /></AdminRoute>} />
      <Route path="/cart" element={<ProtectedRoute><ShoppingCart /></ProtectedRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/account" element={<ProtectedRoute><AccountDashboard /></ProtectedRoute>} />
      <Route path="/account/orders" element={<ProtectedRoute><AccountDashboard initialSection="orders" /></ProtectedRoute>} />
      <Route path="/account/orders/:orderId" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      {import.meta.env.DEV && <Route path="/dev/checkout-preview" element={<CheckoutPreview />} />}
      <Route path="/order-success" element={<ProtectedRoute><CheckoutSuccess /></ProtectedRoute>} />
      <Route path="/order-confirmation" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
      <Route path="/payment/success" element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
      <Route path="/payment/failure" element={<ProtectedRoute><PaymentFailure /></ProtectedRoute>} />
      <Route path="/payment/pending" element={<ProtectedRoute><PaymentPending /></ProtectedRoute>} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}

export default App;

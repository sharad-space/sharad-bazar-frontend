import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getAccessToken } from '../../services/api.js';
import { getProduct, getProductErrorMessage } from '../../services/productService.js';
import { addCartItem } from '../../services/cartService.js';
import ProductImage from './ProductImage.jsx';
import CartNavLink from '../cart/CartNavLink.jsx';
import './ProductDetails.css';

function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState('');
  const [cartError, setCartError] = useState('');
  const [cartMessage, setCartMessage] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    getProduct(id)
      .then((result) => {
        if (!active) return;
        setProduct(result);
        setSelectedImage(result.mainImageUrl || result.images?.[0]?.imageUrl || '');
        setError('');
        setLoadedId(id);
      })
      .catch((requestError) => {
        if (!active) return;
        setProduct(null);
        setError(getProductErrorMessage(requestError, 'Unable to load this product. Please try again.'));
        setLoadedId(id);
      });
    return () => { active = false; };
  }, [id]);

  const addToCart = async () => {
    if (!product) return;
    setCartError('');
    setCartMessage('');
    if (!getAccessToken()) {
      setCartError('Log in with a customer account to add this product to your cart.');
      return;
    }
    setAdding(true);
    try {
      await addCartItem(product.id, quantity);
      setCartMessage(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your cart.`);
    } catch (requestError) {
      setCartError(getProductErrorMessage(requestError, 'Unable to add this product to your cart.'));
    } finally {
      setAdding(false);
    }
  };

  const images = product ? [...new Set([product.mainImageUrl, ...(product.images || []).map((image) => image.imageUrl)].filter(Boolean))] : [];

  return (
    <main className="product-detail-page">
      <header className="store-header">
        <Link to="/" className="store-brand"><span className="store-brand-icon">S</span><span>Sharad<span>Bazar</span></span></Link>
        <nav className="store-header-links" aria-label="Store navigation"><Link to="/">Home</Link><Link to="/products">Products</Link><Link to="/account">My account</Link><CartNavLink /></nav>
      </header>
      <div className="product-detail-wrap">
        <p className="product-breadcrumb"><Link to="/products">Products</Link><span aria-hidden="true">/</span>{product?.categoryName || 'Details'}<span aria-hidden="true">/</span><span>{product?.name || 'Product details'}</span></p>
        {loadedId !== id ? (
          <div className="product-detail-state" role="status">Loading product details…</div>
        ) : error ? (
          <div className="product-detail-state" role="alert"><h1>Product unavailable</h1><p>{error}</p><Link className="product-back-button" to="/products">Back to products</Link></div>
        ) : product ? (
          <article className="product-detail-card">
            <div className="product-gallery">
              <div className="product-main-image"><ProductImage src={selectedImage} alt={product.name} loading="eager" /></div>
              {images.length > 1 && <div className="product-thumbnails" aria-label="Product images">{images.map((image) => <button className={image === selectedImage ? 'selected' : ''} type="button" key={image} onClick={() => setSelectedImage(image)} aria-label="Show product image"><ProductImage src={image} alt={product.name} /></button>)}</div>}
            </div>
            <div className="product-information">
              <Link className="product-category-link" to={product.categoryId ? `/products?categoryId=${product.categoryId}` : '/products'}>{product.categoryName || 'Sharad Bazar collection'}</Link>
              {product.brand && <p className="product-brand-label">{product.brand}</p>}
              <h1>{product.name}</h1>
              {product.sku && <p className="product-sku">SKU: {product.sku}</p>}
              <div className="product-detail-prices"><strong>{money(product.price)}</strong>{Number(product.mrp) > Number(product.price) && <><del>{money(product.mrp)}</del>{Number(product.discountPercentage) > 0 && <span>{Math.round(Number(product.discountPercentage))}% off</span>}</>}</div>
              <p className={`product-stock ${product.stockQuantity > 0 ? 'available' : 'unavailable'}`}>{product.stockQuantity > 0 ? `${product.stockQuantity} available` : 'Currently out of stock'}</p>
              {product.description && <div className="product-description"><h2>Product description</h2><p>{product.description}</p></div>}
              {product.stockQuantity > 0 && <div className="product-purchase-controls"><label htmlFor="product-quantity">Quantity</label><div className="product-quantity-control"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1}>−</button><input id="product-quantity" type="number" min="1" max={product.stockQuantity} value={quantity} onChange={(event) => { const value = Number(event.target.value); setQuantity(Math.min(product.stockQuantity, Math.max(1, value || 1))); }} /><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(product.stockQuantity, value + 1))} disabled={quantity >= product.stockQuantity}>+</button></div><button className="product-add-button" type="button" onClick={addToCart} disabled={adding}>{adding ? 'Adding to cart…' : 'Add to cart'}</button></div>}
              {cartMessage && <p className="product-feedback product-feedback-success" role="status">{cartMessage}</p>}
              {cartError && <p className="product-feedback" role="alert">{cartError} <button type="button" onClick={() => navigate('/login')}>Log in</button></p>}
              <Link className="product-continue-link" to="/products">Continue shopping</Link>
            </div>
          </article>
        ) : null}
      </div>
    </main>
  );
}

export default ProductDetails;

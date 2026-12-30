import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../../services/authService.js';
import { getAdminProducts, updateAdminProduct } from '../../services/productService.js';
import ProductImage from '../products/ProductImage.jsx';
import './AdminProductImages.css';

const PAGE_SIZE = 50;

function makeImageKey() {
  return `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function mapProductImages(product) {
  const rows = (product.images || [])
    .filter((image) => image.imageUrl)
    .sort((first, second) => first.displayOrder - second.displayOrder)
    .map((image) => ({ key: `existing-${image.id}`, url: image.imageUrl, primary: image.primaryImage }));

  if (product.mainImageUrl && !rows.some((image) => image.url === product.mainImageUrl)) {
    rows.unshift({ key: makeImageKey(), url: product.mainImageUrl, primary: true });
  }

  if (rows.length === 0) rows.push({ key: makeImageKey(), url: '', primary: true });

  const primary = rows.find((image) => image.primary)
    || rows.find((image) => image.url === product.mainImageUrl)
    || rows[0];
  return { images: rows, primaryKey: primary.key };
}

function getAdminError(error, action) {
  const status = error.response?.status;
  const body = error.response?.data;
  if (status === 401) return 'Your session expired. Log in as an administrator and try again.';
  if (status === 403) return 'Your account is not authorized to manage products.';
  if (status === 404) return 'The product could not be found. Refresh the list and try again.';
  if (status === 409) return body?.message || 'This product conflicts with an existing product record.';
  if (body?.errors && typeof body.errors === 'object') {
    return Object.entries(body.errors).map(([field, message]) => `${field}: ${message}`).join(' ');
  }
  if (body?.message) return body.message;
  if (!error.response) return 'Cannot reach Sharad Bazar. Check the server connection and try again.';
  return `Unable to ${action}. Please try again.`;
}

function validateImages(images, primaryKey) {
  if (images.length < 1) return 'Add a main image URL before saving.';
  if (images.length > 20) return 'A product can have at most 20 images.';
  const trimmed = images.map((image) => image.url.trim());
  if (trimmed.some((url) => !url)) return 'Complete or remove every blank image URL.';
  if (new Set(trimmed).size !== trimmed.length) return 'Each image URL must be unique.';
  if (!images.some((image) => image.key === primaryKey)) return 'Select a main image.';

  for (const url of trimmed) {
    if (url.length > 500) return 'Image URLs must be 500 characters or fewer.';
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:') return 'Use HTTPS image URLs so images work securely across environments.';
    } catch {
      return 'Enter a valid absolute HTTPS image URL for each image.';
    }
  }
  return '';
}

function AdminProductImages() {
  const navigate = useNavigate();
  const keyCounter = useRef(0);
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [primaryKey, setPrimaryKey] = useState('');
  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        const result = await getAdminProducts({
          page,
          size: PAGE_SIZE,
          sortBy: 'name',
          direction: 'asc',
          ...(appliedKeyword ? { keyword: appliedKeyword } : {}),
        });
        if (!active) return;
        setProducts(Array.isArray(result?.content) ? result.content : []);
        setTotalPages(result?.totalPages || 0);
        setError('');
      } catch (requestError) {
        if (active) setError(getAdminError(requestError, 'load products'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => { active = false; };
  }, [appliedKeyword, page, reloadKey]);

  const selectProduct = (product) => {
    setSelectedId(String(product.id));
    setSelectedProduct(product);
    const mapped = mapProductImages(product);
    setImages(mapped.images);
    setPrimaryKey(mapped.primaryKey);
    setFormError('');
    setMessage('');
  };

  const updateImageUrl = (imageKey, value) => {
    setImages((current) => current.map((image) => image.key === imageKey ? { ...image, url: value } : image));
    setFormError('');
    setMessage('');
  };

  const addGalleryImage = () => {
    keyCounter.current += 1;
    setImages((current) => [...current, { key: `${makeImageKey()}-${keyCounter.current}`, url: '' }]);
    setFormError('');
  };

  const removeImage = (imageKey) => {
    const remaining = images.filter((image) => image.key !== imageKey);
    setImages(remaining);
    if (primaryKey === imageKey) setPrimaryKey(remaining[0]?.key || '');
    setFormError('');
    setMessage('');
  };

  const moveImage = (imageKey, offset) => {
    setImages((current) => {
      const index = current.findIndex((image) => image.key === imageKey);
      const destination = index + offset;
      if (index < 0 || destination < 0 || destination >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[destination]] = [reordered[destination], reordered[index]];
      return reordered;
    });
    setMessage('');
  };

  const searchProducts = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setLoading(true);
    setProducts([]);
    setSelectedId('');
    setSelectedProduct(null);
    setImages([]);
    setAppliedKeyword(String(formData.get('product-search') || '').trim());
    setPage(0);
  };

  const changePage = (nextPage) => {
    setLoading(true);
    setProducts([]);
    setPage(nextPage);
  };

  const submitImages = async (event) => {
    event.preventDefault();
    setFormError('');
    setMessage('');
    if (!selectedProduct) {
      setFormError('Select a product before saving its images.');
      return;
    }
    const validationError = validateImages(images, primaryKey);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const mainImageUrl = images.find((image) => image.key === primaryKey)?.url.trim();
    const imageUrls = images.map((image) => image.url.trim());
    const request = {
      name: selectedProduct.name,
      description: selectedProduct.description || null,
      sku: selectedProduct.sku,
      price: selectedProduct.price,
      mrp: selectedProduct.mrp,
      stockQuantity: selectedProduct.stockQuantity,
      categoryId: selectedProduct.categoryId,
      brand: selectedProduct.brand || null,
      mainImageUrl,
      active: selectedProduct.active,
      imageUrls,
    };

    setSaving(true);
    try {
      const updated = await updateAdminProduct(selectedProduct.id, request);
      setSelectedProduct(updated);
      setSelectedId(String(updated.id));
      const mapped = mapProductImages(updated);
      setImages(mapped.images);
      setPrimaryKey(mapped.primaryKey);
      setProducts((current) => current.map((product) => product.id === updated.id ? updated : product));
      setMessage('Product images saved successfully.');
    } catch (requestError) {
      setFormError(getAdminError(requestError, 'save product images'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <main className="admin-images-page">
      <header className="admin-images-header">
        <Link to="/" className="store-brand"><span className="store-brand-icon">S</span><span>Sharad<span>Bazar</span></span></Link>
        <nav aria-label="Admin navigation"><Link to="/products">Store</Link><button type="button" onClick={handleLogout}>Sign out</button></nav>
      </header>

      <div className="admin-images-content">
        <div className="admin-images-title"><div><p className="admin-images-eyebrow">CATALOG MANAGEMENT</p><h1>Product image management</h1><p>Set a primary image and manage the ordered gallery for each product.</p></div></div>

        <section className="admin-products-panel" aria-labelledby="admin-products-title">
          <div className="admin-panel-heading"><div><h2 id="admin-products-title">Choose a product</h2><p>Search the catalog, then select a product to edit its images.</p></div><form className="admin-product-search" onSubmit={searchProducts}><input name="product-search" type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Search by product name or SKU" aria-label="Search products" /><button type="submit">Search</button></form></div>
          {error && <p className="admin-image-alert" role="alert">{error} {error.includes('expired') && <Link to="/login">Log in</Link>}<button type="button" onClick={() => { setLoading(true); setReloadKey((value) => value + 1); }}>Try again</button></p>}
          {loading ? <div className="admin-products-loading" role="status">Loading products…</div> : products.length === 0 ? <div className="admin-products-empty">No products found. Try another search.</div> : (
            <div className="admin-product-options">
              {products.map((product) => (
                <button key={product.id} type="button" className={`admin-product-option ${selectedId === String(product.id) ? 'selected' : ''}`} onClick={() => selectProduct(product)} aria-pressed={selectedId === String(product.id)}>
                  <span className="admin-product-option-image"><ProductImage src={product.mainImageUrl || product.images?.find((image) => image.primaryImage)?.imageUrl || product.images?.[0]?.imageUrl} alt={product.name} /></span>
                  <span className="admin-product-option-info"><strong>{product.name}</strong><small>SKU: {product.sku}</small><small>{product.active ? 'Active' : 'Inactive'}</small></span>
                </button>
              ))}
            </div>
          )}
          {totalPages > 1 && <div className="admin-product-pagination"><button type="button" onClick={() => changePage(Math.max(0, page - 1))} disabled={page === 0 || loading}>Previous</button><span>Page {page + 1} of {totalPages}</span><button type="button" onClick={() => changePage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1 || loading}>Next</button></div>}
        </section>

        {selectedProduct && (
          <section className="admin-image-editor" aria-labelledby="image-editor-title">
            <div className="admin-panel-heading"><div><p className="admin-images-eyebrow">{selectedProduct.sku}</p><h2 id="image-editor-title">Images for {selectedProduct.name}</h2><p>Choose the primary image and arrange gallery images in display order.</p></div></div>
            {formError && <p className="admin-image-alert" role="alert">{formError}</p>}
            {message && <p className="admin-image-success" role="status">{message}</p>}
            <form onSubmit={submitImages}>
              <div className="admin-image-list">
                {images.map((image, index) => (
                  <article className={`admin-image-row ${image.key === primaryKey ? 'is-primary' : ''}`} key={image.key}>
                    <div className="admin-image-row-preview"><ProductImage src={image.url} alt={`${selectedProduct.name} image ${index + 1}`} loading="eager" /></div>
                    <div className="admin-image-row-fields">
                      <label>{image.key === primaryKey ? 'Main image URL' : `Gallery image ${index + 1} URL`}<input type="url" value={image.url} onChange={(event) => updateImageUrl(image.key, event.target.value)} placeholder="Paste an HTTPS image URL" maxLength={500} required /></label>
                      <div className="admin-image-row-actions">
                        <label className="admin-primary-choice"><input type="radio" name="primary-image" checked={image.key === primaryKey} onChange={() => { setPrimaryKey(image.key); setFormError(''); }} />Use as main image</label>
                        <div className="admin-image-order"><span>Display order {index + 1}</span><button type="button" onClick={() => moveImage(image.key, -1)} disabled={index === 0} aria-label={`Move image ${index + 1} earlier`}>↑</button><button type="button" onClick={() => moveImage(image.key, 1)} disabled={index === images.length - 1} aria-label={`Move image ${index + 1} later`}>↓</button><button type="button" className="admin-remove-image" onClick={() => removeImage(image.key)} disabled={images.length === 1} aria-label={`Remove image ${index + 1}`}>Remove</button></div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div className="admin-image-editor-actions"><button className="admin-add-gallery" type="button" onClick={addGalleryImage} disabled={images.length >= 20}>+ Add gallery image</button><button className="admin-save-images" type="submit" disabled={saving}>{saving ? 'Saving images…' : 'Save image changes'}</button></div>
              <p className="admin-image-help">Use real HTTPS image URLs. The first position controls gallery display order; the selected image is saved as the main image.</p>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}

export default AdminProductImages;

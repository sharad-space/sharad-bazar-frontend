import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCategories, getProductErrorMessage, getProducts, searchProducts } from '../../services/productService.js';
import { addCartItem } from '../../services/cartService.js';
import { getAccessToken } from '../../services/api.js';
import ProductImage from './ProductImage.jsx';
import CartNavLink from '../cart/CartNavLink.jsx';
import './ProductListing.css';

const PAGE_SIZE = 12;

function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function imageFor(product) {
  return product.mainImageUrl || product.images?.[0]?.imageUrl || '';
}

function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get('keyword') || '';
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(() => searchParams.get('categoryId') || '');
  const [sort, setSort] = useState('createdAt:desc');
  const [page, setPage] = useState(0);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [cartBusyId, setCartBusyId] = useState(null);
  const [cartMessage, setCartMessage] = useState('');
  const [cartError, setCartError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((items) => { if (active) setCategories(Array.isArray(items) ? items : []); })
      .catch((requestError) => { if (active) setCategoryError(getProductErrorMessage(requestError, 'Unable to load categories.')); });
    return () => { active = false; };
  }, []);

  const [sortBy, direction] = sort.split(':');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (keyword.trim()) {
          const result = await searchProducts({ keyword: keyword.trim(), page, size: PAGE_SIZE, sortBy, direction });
          if (!active) return;
          setError('');
          let matches = Array.isArray(result?.content) ? result.content : [];
          if (categoryId) matches = matches.filter((product) => String(product.categoryId) === categoryId);
          setProducts(matches);
          setTotalPages(result?.totalPages || 0);
          setTotalResults(categoryId ? matches.length : result?.totalElements || matches.length);
        } else {
          const params = { page, size: PAGE_SIZE, sortBy, direction };
          if (categoryId) params.categoryId = categoryId;
          const result = await getProducts(params);
          if (!active) return;
          setError('');
          setProducts(Array.isArray(result?.content) ? result.content : []);
          setTotalPages(result?.totalPages || 0);
          setTotalResults(result?.totalElements || 0);
        }
      } catch (requestError) {
        if (active) setError(getProductErrorMessage(requestError, 'Unable to load products. Please try again.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [categoryId, direction, keyword, page, reloadKey, sortBy]);

  const pageNumbers = useMemo(() => {
    const start = Math.min(Math.max(page - 3, 0), Math.max(totalPages - 7, 0));
    return Array.from({ length: Math.min(totalPages, 7) }, (_, index) => start + index);
  }, [page, totalPages]);

  const submitSearch = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get('keyword') || '').trim();
    setLoading(true);
    setPage(0);
    const nextParams = {};
    if (value) nextParams.keyword = value;
    if (categoryId) nextParams.categoryId = categoryId;
    setSearchParams(nextParams);
  };

  const changeCategory = (event) => {
    const nextCategoryId = event.target.value;
    setLoading(true);
    setCategoryId(nextCategoryId);
    setPage(0);
    const nextParams = {};
    if (keyword) nextParams.keyword = keyword;
    if (nextCategoryId) nextParams.categoryId = nextCategoryId;
    setSearchParams(nextParams);
  };

  const changePage = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  const addToCart = useCallback(async (product) => {
    setCartBusyId(product.id);
    setCartMessage('');
    setCartError('');
    try {
      if (!getAccessToken()) {
        setCartError('Log in to a customer account before adding products to your cart.');
        return;
      }
      await addCartItem(product.id, 1);
      setCartMessage(`${product.name} was added to your cart.`);
    } catch (requestError) {
      setCartError(getProductErrorMessage(requestError, 'Unable to add this product to your cart.'));
    } finally {
      setCartBusyId(null);
    }
  }, []);

  return (
    <main className="store-page">
      <header className="store-header">
        <Link to="/" className="store-brand"><span className="store-brand-icon">S</span><span>Sharad<span>Bazar</span></span></Link>
        <nav className="store-header-links" aria-label="Store navigation"><Link to="/">Home</Link><Link to="/products" aria-current="page">Products</Link><Link to="/account">My account</Link><CartNavLink /></nav>
      </header>

      <section className="catalog-hero">
        <div><p className="catalog-eyebrow">SHARAD BAZAR COLLECTION</p><h1>Find something you’ll love.</h1><p>Explore products from our latest collection.</p></div>
        <form className="catalog-search" onSubmit={submitSearch} role="search">
          <input name="keyword" type="search" defaultValue={keyword} placeholder="Search products by name or brand" aria-label="Search products" />
          <button type="submit">Search</button>
        </form>
      </section>

      <section className="catalog-layout" aria-label="Product catalog">
        <aside className="catalog-filters">
          <h2>Browse</h2>
          <label htmlFor="catalog-category">Category</label>
          <select id="catalog-category" value={categoryId} onChange={changeCategory}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          {categoryError && <p className="catalog-small-error" role="status">{categoryError}</p>}
          <label htmlFor="catalog-sort">Sort products</label>
          <select id="catalog-sort" value={sort} onChange={(event) => { setLoading(true); setSort(event.target.value); setPage(0); }}>
            <option value="createdAt:desc">Newest first</option>
            <option value="price:asc">Price: low to high</option>
            <option value="price:desc">Price: high to low</option>
            <option value="name:asc">Name: A to Z</option>
          </select>
        </aside>

        <div className="catalog-results">
          <div className="catalog-results-heading"><div><p className="catalog-eyebrow">SHOP ALL</p><h2>{keyword ? `Results for “${keyword}”` : 'All products'}</h2></div><span>{totalResults} {totalResults === 1 ? 'product' : 'products'}</span></div>
          {cartMessage && <p className="catalog-notice catalog-notice-success" role="status">{cartMessage}</p>}
          {cartError && <p className="catalog-notice" role="alert">{cartError} <Link to="/login">Log in</Link></p>}

          {loading ? (
            <div className="catalog-loading" role="status">Loading products…</div>
          ) : error ? (
            <div className="catalog-empty" role="alert"><h3>Products couldn’t load</h3><p>{error}</p><button type="button" onClick={() => { setLoading(true); setReloadKey((value) => value + 1); }}>Try again</button></div>
          ) : products.length === 0 ? (
            <div className="catalog-empty"><span aria-hidden="true">⌕</span><h3>No products found</h3><p>Try another search or choose a different category.</p><button type="button" onClick={() => { setLoading(true); setCategoryId(''); setPage(0); setSearchParams({}); }}>Clear filters</button></div>
          ) : (
            <>
              <div className="catalog-grid">
                {products.map((product) => {
                  const image = imageFor(product);
                  return (
                    <article className="catalog-card" key={product.id}>
                      <Link className="catalog-card-image" to={`/products/${product.id}`} aria-label={`View ${product.name}`}>
                        <ProductImage src={image} alt={product.name} />
                        {Number(product.discountPercentage) > 0 && <span className="catalog-discount">{Math.round(Number(product.discountPercentage))}% off</span>}
                      </Link>
                      <div className="catalog-card-body">
                        <span className="catalog-card-category">{product.categoryName || 'Collection'}</span>
                        <Link className="catalog-card-title" to={`/products/${product.id}`}><h3>{product.name}</h3></Link>
                        {product.brand && <span className="catalog-card-brand">{product.brand}</span>}
                        <div className="catalog-card-price"><strong>{money(product.price)}</strong>{Number(product.mrp) > Number(product.price) && <del>{money(product.mrp)}</del>}</div>
                        <div className="catalog-card-actions"><Link className="catalog-details-link" to={`/products/${product.id}`}>View details</Link><button type="button" onClick={() => addToCart(product)} disabled={cartBusyId === product.id || product.stockQuantity < 1}>{cartBusyId === product.id ? 'Adding…' : product.stockQuantity < 1 ? 'Out of stock' : 'Add to cart'}</button></div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {totalPages > 1 && <nav className="catalog-pagination" aria-label="Product pages"><button type="button" onClick={() => changePage(Math.max(0, page - 1))} disabled={page === 0}>Previous</button>{pageNumbers.map((number) => <button key={number} type="button" className={number === page ? 'current' : ''} aria-current={number === page ? 'page' : undefined} onClick={() => changePage(number)}>{number + 1}</button>)}<button type="button" onClick={() => changePage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1}>Next</button></nav>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default ProductListing;

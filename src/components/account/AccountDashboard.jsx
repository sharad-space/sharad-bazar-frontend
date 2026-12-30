import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import { logout } from '../../services/authService.js';
import AccountOverview from './AccountOverview.jsx';
import ProfileSection from './ProfileSection.jsx';
import AddressSection from './AddressSection.jsx';
import WishlistSection from './WishlistSection.jsx';
import ChangePassword from './ChangePassword.jsx';
import OrderHistory from '../orders/OrderHistory.jsx';
import CartNavLink from '../cart/CartNavLink.jsx';
import './AccountDashboard.css';

const NAV_ITEMS = [
  { id: 'overview', label: 'Account overview', icon: '⌂' },
  { id: 'profile', label: 'My profile', icon: '◉' },
  { id: 'orders', label: 'My orders', icon: '▤' },
  { id: 'addresses', label: 'My addresses', icon: '⌖' },
  { id: 'wishlist', label: 'Wishlist', icon: '♡' },
  { id: 'security', label: 'Change password', icon: '▣' },
];

function AccountDashboard({ initialSection = 'overview' }) {
  const [activeSection, setActiveSection] = useState(initialSection);
  const [profile, setProfile] = useState(null);
  const [addressesCount, setAddressesCount] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleUnauthorized = useCallback(() => {
    navigate('/login', { replace: true, state: { from: { pathname: location.pathname } } });
  }, [location.pathname, navigate]);

  useEffect(() => {
    let active = true;
    const loadAccount = async () => {
      setLoading(true);
      setError('');
      try {
        const profileResponse = await api.get('/api/v1/users/profile');
        if (!active) return;
        const customerProfile = profileResponse.data.data;
        if (customerProfile.role !== 'CUSTOMER') {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setProfile(customerProfile);
        const [addressResult, wishlistResult] = await Promise.allSettled([
          api.get('/api/v1/users/addresses'),
          api.get('/api/v1/wishlist/count'),
        ]);
        if (!active) return;
        if (addressResult.status === 'fulfilled') setAddressesCount(addressResult.value.data.data?.length ?? 0);
        if (wishlistResult.status === 'fulfilled') setWishlistCount(wishlistResult.value.data.data?.count ?? 0);
      } catch (requestError) {
        if (!active) return;
        if (requestError.response?.status === 401) handleUnauthorized();
        else if (requestError.response?.status === 403) setError('You do not have permission to access this customer account.');
        else setError(requestError.response?.data?.message || 'Unable to load your account. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAccount();
    return () => { active = false; };
  }, [handleUnauthorized, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderSection = () => {
    if (!profile) return null;
    switch (activeSection) {
      case 'profile': return <ProfileSection profile={profile} onProfileUpdated={setProfile} onUnauthorized={handleUnauthorized} />;
      case 'orders': return <div className="dashboard-content"><OrderHistory /></div>;
      case 'addresses': return <AddressSection onUnauthorized={handleUnauthorized} />;
      case 'wishlist': return <WishlistSection onUnauthorized={handleUnauthorized} />;
      case 'security': return <ChangePassword onUnauthorized={handleUnauthorized} />;
      default: return <AccountOverview profile={profile} addressesCount={addressesCount ?? '—'} wishlistCount={wishlistCount ?? '—'} onNavigate={setActiveSection} />;
    }
  };

  return (
    <main className="customer-account-page">
      <header className="customer-account-header">
        <Link to="/" className="customer-account-brand" aria-label="Sharad Bazar home"><span className="customer-account-brand-icon">S</span><span>Sharad<span>Bazar</span></span></Link>
        <div className="customer-header-actions"><span className="customer-header-greeting">Hello, {profile?.name || 'Customer'}</span><CartNavLink /><button onClick={handleLogout}>Logout</button></div>
      </header>
      <div className="customer-account-layout">
        <aside className="customer-account-sidebar">
          <div className="customer-sidebar-title"><span className="customer-sidebar-avatar">{profile?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'}</span><div><strong>{profile?.name || 'My account'}</strong><span>{profile?.email || 'Customer account'}</span></div></div>
          <nav aria-label="Customer account sections" className="customer-account-nav">
            {NAV_ITEMS.map((item) => <button key={item.id} className={activeSection === item.id ? 'active' : ''} onClick={() => setActiveSection(item.id)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}
          </nav>
          <button className="customer-sidebar-logout" onClick={handleLogout}><span aria-hidden="true">↪</span>Sign out</button>
        </aside>
        <section className="customer-account-main" aria-live="polite">
          {loading ? <div className="dashboard-loading dashboard-main-loading">Loading your account…</div> : error ? <div className="dashboard-alert" role="alert">{error}<button className="dashboard-text-button" onClick={() => window.location.reload()}>Try again</button></div> : renderSection()}
        </section>
      </div>
    </main>
  );
}

export default AccountDashboard;

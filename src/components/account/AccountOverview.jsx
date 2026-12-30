function AccountOverview({ profile, addressesCount, wishlistCount, onNavigate }) {
  const cards = [
    { key: 'profile', label: 'Profile details', value: 'Manage your information', icon: '◉' },
    { key: 'addresses', label: 'Saved addresses', value: `${addressesCount} saved`, icon: '⌖' },
    { key: 'wishlist', label: 'Wishlist', value: `${wishlistCount} items`, icon: '♡' },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-welcome">
        <div className="dashboard-avatar">{profile?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'}</div>
        <div>
          <p className="dashboard-eyebrow">ACCOUNT OVERVIEW</p>
          <h2>Welcome, {profile?.name || 'Customer'}</h2>
          <p>Your Sharad Bazar account at a glance.</p>
        </div>
      </div>
      <div className="dashboard-summary-grid">
        {cards.map((card) => (
          <button className="dashboard-summary-card" key={card.key} onClick={() => onNavigate(card.key)}>
            <span className="dashboard-summary-icon" aria-hidden="true">{card.icon}</span>
            <span className="dashboard-summary-label">{card.label}</span>
            <strong>{card.value}</strong>
            <span className="dashboard-card-link">View details →</span>
          </button>
        ))}
      </div>
      <section className="dashboard-panel dashboard-order-note">
        <div><span className="dashboard-panel-icon">▤</span><div><h3>My orders</h3><p>Order history will be available soon.</p></div></div>
        <button className="dashboard-secondary-button" onClick={() => onNavigate('orders')}>View orders</button>
      </section>
    </div>
  );
}

export default AccountOverview;

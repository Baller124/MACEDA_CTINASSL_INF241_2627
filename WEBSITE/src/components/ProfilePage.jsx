import { ProductImage } from './ProductImage'
import { sushiProducts, teaProducts } from '../data/products'

export function ProfilePage({ profile, saving, deleting, error, editing, onEdit, onChange, onImageChange, onClearImage, onSave, onCancelEdit, onDeleteAccount, onLogout, recentOrders, onAdd }) {
  const featuredProducts = [teaProducts[0], sushiProducts[2]]
  const displayName = profile.fullName || profile.username
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <section className="account-page" aria-label="My account">
      <div className="account-profile-layout">
        <section className="account-profile-column" aria-labelledby="profile-title">
          <h1 id="profile-title">My Profile</h1>
          <div className="account-profile-card">
            <div className={'account-avatar' + (profile.profileImage ? ' account-avatar--image' : '')} aria-hidden="true" style={profile.profileImage ? { backgroundImage: 'url("' + profile.profileImage + '")' } : undefined}>
              {!profile.profileImage && initials}
            </div>
            <h2>{displayName}</h2>
            <p className="account-handle">@{profile.username}</p>
            <span className="account-member-badge">Regular Member</span>
            {editing ? (
              <form className="profile-form" onSubmit={onSave}>
                <label className="profile-image-picker">
                  Profile image
                  <span className="profile-image-picker__row">
                    <span className={'profile-image-preview' + (profile.profileImage ? ' has-image' : '')} style={profile.profileImage ? { backgroundImage: 'url("' + profile.profileImage + '")' } : undefined}>
                      {!profile.profileImage && initials}
                    </span>
                    <span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onImageChange} disabled={saving} />
                      <small>JPG, PNG, or WebP · resized automatically for your profile</small>
                    </span>
                  </span>
                </label>
                {profile.profileImage && <button className="profile-image-remove" type="button" onClick={onClearImage} disabled={saving}>Remove image</button>}
                <label>
                  Full name
                  <input value={profile.fullName} onChange={(event) => onChange({ ...profile, fullName: event.target.value })} autoComplete="name" maxLength={100} />
                </label>
                <label>
                  Username
                  <input value={profile.username} onChange={(event) => onChange({ ...profile, username: event.target.value })} autoComplete="username" required />
                </label>
                <label>
                  Email address
                  <input type="email" value={profile.email} onChange={(event) => onChange({ ...profile, email: event.target.value })} autoComplete="email" required />
                </label>
                <label>
                  Mobile number
                  <input type="tel" value={profile.mobile} onChange={(event) => onChange({ ...profile, mobile: event.target.value })} autoComplete="tel" maxLength={32} />
                </label>
                <label>
                  Delivery address
                  <textarea value={profile.deliveryAddress} onChange={(event) => onChange({ ...profile, deliveryAddress: event.target.value })} autoComplete="street-address" maxLength={250} rows={3} />
                </label>
                {error && <p className="profile-error" role="alert">{error}</p>}
                <div className="account-profile-actions">
                  <button className="account-profile-button account-profile-button--edit" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
                  <button className="account-profile-button account-profile-button--logout" type="button" onClick={onCancelEdit} disabled={saving}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="account-details">
                  <p><strong>USERNAME:</strong> <span>{profile.username || 'Not provided'}</span></p>
                  <p><strong>GMAIL / EMAIL:</strong> <span>{profile.email || 'Not provided'}</span></p>
                  <p><strong>MOBILE:</strong> <span>{profile.mobile || 'Not provided'}</span></p>
                  <p><strong>DELIVERY ADDRESS:</strong> <span>{profile.deliveryAddress || 'Not provided'}</span></p>
                </div>
                <div className="account-profile-actions">
                  <button className="account-profile-button account-profile-button--edit" type="button" onClick={onEdit}>Edit Profile</button>
                  <button className="account-profile-button account-profile-button--logout" type="button" onClick={onLogout}>Log Out</button>
                </div>
                <button className="account-delete-button" type="button" onClick={onDeleteAccount} disabled={deleting}>
                  {deleting ? 'Deleting account...' : 'Delete Account'}
                </button>
              </>
            )}
          </div>
        </section>

        <aside className="account-profile-sidebar">
          <section className="account-info-card" aria-labelledby="featured-title">
            <h2 id="featured-title">FEATURED TEA &amp; SUSHI</h2>
            <div className="account-featured-grid">
              {featuredProducts.map((product) => (
                <article className="account-featured-item" key={`${product.category}-${product.name}`}>
                  <ProductImage product={product} className="account-featured-image" />
                  <h3>{product.name}</h3>
                  <div className="account-featured-item__bottom">
                    <strong>${product.price.toFixed(2)}</strong>
                    <button type="button" onClick={() => onAdd(product)}>Add</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="account-info-card account-orders" aria-labelledby="orders-title">
            <h2 id="orders-title">RECENT ORDERS</h2>
            {recentOrders.length ? (
              <ul className="account-orders-list">
                {recentOrders.flatMap((order) => order.items.map((item, index) => (
                  <li key={`${order.id}-${index}`}>
                    <ProductImage product={item} className="account-order-image" />
                    <div className="account-order-description">
                      <strong>{item.quantity}x {item.name}</strong>
                      <b>${(item.price * item.quantity).toFixed(2)}</b>
                    </div>
                    <span>Order placed</span>
                  </li>
                )))}
              </ul>
            ) : <p className="account-orders-empty">Your placed orders will appear here.</p>}
          </section>
        </aside>
      </div>
    </section>
  )
}

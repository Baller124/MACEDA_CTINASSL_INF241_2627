import { useEffect, useMemo, useState } from 'react'
import { Icon } from './components/Icon'
import { CartPanel } from './components/CartPanel'
import { DeleteAccountDialog } from './components/DeleteAccountDialog'
import { InventoryPanel } from './components/InventoryPanel'
import { NavigationPanel } from './components/NavigationPanel'
import { ProfilePage } from './components/ProfilePage'
import { ProductImage } from './components/ProductImage'
import { allProducts, sushiProducts, teaProducts } from './data/products'
import { apiRequest, postApi } from './lib/api'
import './App.css'
function PasswordInput({ label, value, onChange, required = true, autoComplete, minLength }) {
  const [visible, setVisible] = useState(false)

  return (
    <label className="auth-field">
      <span>{label}</span>
      <span className="password-wrap">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          minLength={minLength}
        />
        <button
          className="eye-button"
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon name="eye" size={23} />
        </button>
      </span>
    </label>
  )
}

function AuthPage({ mode, onLogin, onCreateAccount, onNavigate }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pin, setPin] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function submitLogin(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await onLogin({ identifier: username.trim(), password })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to log in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function submitSignup(event) {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    setIsSubmitting(true)
    try {
      await onCreateAccount({ username: username.trim(), email: email.trim(), password })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create the account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function sendPin() {
    setError('')
    setMessage('Password reset is not connected yet. Email verification must be configured first.')
  }

  function submitReset(event) {
    event.preventDefault()
    setError('')
    setError('Password reset is not available until email verification is configured.')
  }

  if (mode === 'login') {
    return (
      <main className="auth-page">
        <section className="auth-left">
          <div className="brand-heading">
            <p>Welcome to</p>
            <h1>Urban Roll</h1>
          </div>
          <form className="login-card" onSubmit={submitLogin}>
            <div className="brand-mark" aria-label="Urban Roll" />
            <label className="auth-field">
              <span>Username</span>
              <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" placeholder="Enter your username" required />
            </label>
            <PasswordInput label="Password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
            <button type="button" className="forgot-link" onClick={() => onNavigate('forgot')}>Forgot password?</button>
            {error && <p className="form-message form-message--error" role="alert">{error}</p>}
            <div className="auth-actions">
              <button className="button button--wine" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Logging in...' : 'Log In'}
              </button>
              <button className="button button--gray" type="button" onClick={() => onNavigate('signup')}>Sign up</button>
            </div>
          </form>
        </section>
        <div className="auth-art" aria-hidden="true" />
      </main>
    )
  }

  const isSignup = mode === 'signup'
  return (
    <main className="auth-overlay-page">
      <div className="auth-reference-backdrop" aria-hidden="true" />
      <div className="auth-overlay-shade" aria-hidden="true" />
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <form className="dialog-form" onSubmit={isSignup ? submitSignup : submitReset}>
          <button type="button" className="dialog-back" aria-label="Back to login" onClick={() => onNavigate('login')}>
            <Icon name="back" size={24} />
          </button>
          <h1 id="dialog-title">Sign In</h1>
          {isSignup ? (
            <>
              <label className="auth-field">
                <span>Username :</span>
                <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" placeholder="Choose a username" required />
              </label>
              <label className="auth-field">
                <span>Gmail/Email :</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="name@example.com" required />
              </label>
              <PasswordInput label="Create Password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} />
              <PasswordInput label="Confirm Password:" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" />
            </>
          ) : (
            <>
              <label className="auth-field">
                <span>Username/Email :</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="name@example.com" required />
              </label>
              <PasswordInput label="New Password:" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
              <label className="auth-field">
                <span>One Time Pin:</span>
                <input value={pin} onChange={(event) => setPin(event.target.value)} inputMode="numeric" autoComplete="one-time-code" placeholder="Enter verification code" />
              </label>
              <button type="button" className="send-otp" onClick={sendPin}>Send OTP</button>
              {message && <p className="form-message form-message--info" role="status">{message}</p>}
            </>
          )}
          {error && <p className="form-message form-message--error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button className="button button--wine" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : isSignup ? 'Create' : 'Update'}
            </button>
            <button className="button button--gray" type="button" onClick={() => onNavigate('login')} disabled={isSubmitting}>Cancel</button>
          </div>
        </form>
        <div className={`dialog-art ${isSignup ? 'dialog-art--signup' : 'dialog-art--forgot'}`} aria-hidden="true" />
      </section>
    </main>
  )
}

function MenuHeader({ category, setCategory, search, setSearch, cartCount, onCart, onToggleNav }) {
  return (
    <header className="menu-header">
      <button className="header-logo" type="button" aria-label="Urban Roll home" onClick={() => setCategory('tea')}>
        <span className="brand-mark" />
      </button>
      <label className="search-box">
        <Icon name="search" size={29} />
        <input aria-label="Search menu" placeholder="Search the menu..." value={search} onChange={(event) => setSearch(event.target.value)} />
        {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}><Icon name="close" size={20} /></button>}
      </label>
      <nav className="category-nav" aria-label="Menu categories">
        <button className={category === 'tea' ? 'category-pill is-active' : 'category-pill'} type="button" onClick={() => setCategory('tea')}>TEA</button>
        <button className={category === 'sushi' ? 'category-pill is-active' : 'category-pill'} type="button" onClick={() => setCategory('sushi')}>Sushi</button>
      </nav>
      <button className="icon-button cart-button" type="button" aria-label={`Cart, ${cartCount} items`} onClick={onCart}>
        <Icon name="cart" size={57} />
        {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
      </button>
      <button className="icon-button menu-button" type="button" aria-label="Open navigation menu" onClick={onToggleNav}>
        <Icon name="menu" size={51} />
      </button>
    </header>
  )
}

function ProductCard({ product, compact = false, showCategory = false, onSelect, onAdd }) {
  return (
    <article className={`product-card${compact ? ' product-card--compact' : ''}`}>
      <button className="product-card__open" type="button" onClick={() => onSelect(product)} aria-label={`View ${product.name}`}>
        <ProductImage product={product} />
        <span className="product-name">{product.name}</span>
        {showCategory && <span className="product-category">{product.category}</span>}
      </button>
      <div className="product-card__bottom">
        <span className="product-price">${product.price.toFixed(2)}</span>
        <button className="add-button" type="button" onClick={() => onAdd(product)}>Add</button>
      </div>
    </article>
  )
}

function HorizontalProductCard({ product, onSelect, onAdd }) {
  return (
    <article className="horizontal-product-card">
      <button className="horizontal-product-card__image" type="button" onClick={() => onSelect(product)} aria-label={`View ${product.name}`}>
        <ProductImage product={product} />
      </button>
      <div className="horizontal-product-card__details">
        <button type="button" className="horizontal-product-card__name" onClick={() => onSelect(product)}>{product.name}</button>
        <div className="product-card__bottom">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button className="add-button add-button--wide" type="button" onClick={() => onAdd(product)}>Add</button>
        </div>
      </div>
    </article>
  )
}

const emptyInventoryForm = {
  sku: '',
  name: '',
  category: 'tea',
  price: '',
  stock: '',
  imageFile: '',
}

function profileFromUser(user) {
  return {
    username: user.username,
    email: user.email,
    fullName: user.fullName ?? '',
    mobile: user.mobile ?? '',
    deliveryAddress: user.deliveryAddress ?? '',
    profileImage: user.profileImage ?? '',
  }
}

function MenuPage({ category, setCategory, user, onProfileUpdate, onLogout }) {
  const [search, setSearch] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)
  const [cart, setCart] = useState([])
  const [openPanel, setOpenPanel] = useState('')
  const [orderMessage, setOrderMessage] = useState('')
  const [cartMessage, setCartMessage] = useState('')
  const [recentOrders, setRecentOrders] = useState([])
  const [inventory, setInventory] = useState([])
  const [inventoryLoading] = useState(false)
  const [inventoryError, setInventoryError] = useState('')
  const [inventoryFilter, setInventoryFilter] = useState('active')
  const [inventoryForm, setInventoryForm] = useState(emptyInventoryForm)
  const [editingSku, setEditingSku] = useState('')
  const [inventorySaving, setInventorySaving] = useState(false)
  const [profileForm, setProfileForm] = useState(() => profileFromUser(user))
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileDeleting, setProfileDeleting] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  const query = search.trim().toLowerCase()
  const filteredProducts = useMemo(
    () => (query ? allProducts : category === 'tea' ? teaProducts : sushiProducts)
      .filter((product) => product.name.toLowerCase().includes(query)),
    [category, query],
  )
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  useEffect(() => {
    if (!cartMessage) return undefined
    const timeout = window.setTimeout(() => setCartMessage(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [cartMessage])

  function addToCart(product) {
    setOrderMessage('')
    setCartMessage(`${product.name} added to cart`)
    setCart((current) => {
      const existing = current.find((item) => item.category === product.category && item.name === product.name)
      return existing
        ? current.map((item) => item.category === product.category && item.name === product.name ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }]
    })
  }

  function changeQuantity(product, amount) {
    setCart((current) => current.flatMap((item) => {
      if (item.category !== product.category || item.name !== product.name) return [item]
      const quantity = item.quantity + amount
      return quantity > 0 ? [{ ...item, quantity }] : []
    }))
  }

  function removeFromCart(product) {
    setCart((current) => current.filter((item) => item.category !== product.category || item.name !== product.name))
    setCartMessage(`${product.name} removed from cart`)
  }

  function editInventory(item) {
    setEditingSku(item.sku)
    setInventoryForm({
      sku: item.sku,
      name: item.name,
      category: item.category,
      price: String(item.price),
      stock: String(item.stock),
      imageFile: item.imageFile,
    })
    setInventoryError('')
  }

  function cancelInventoryEdit() {
    setEditingSku('')
    setInventoryForm(emptyInventoryForm)
    setInventoryError('')
  }

  async function saveInventory(event) {
    event.preventDefault()
    setInventorySaving(true)
    setInventoryError('')
    const body = {
      name: inventoryForm.name,
      category: inventoryForm.category,
      price: Number(inventoryForm.price),
      stock: Number(inventoryForm.stock),
      imageFile: inventoryForm.imageFile,
    }

    if (!editingSku) body.sku = inventoryForm.sku

    try {
      const result = await apiRequest(editingSku ? 'inventory/' + editingSku : 'inventory', {
        method: editingSku ? 'PATCH' : 'POST',
        body,
      })
      setInventory((current) => editingSku
        ? current.map((item) => item.sku === result.inventory.sku ? result.inventory : item)
        : [...current, result.inventory].sort((a, b) => a.name.localeCompare(b.name)))
      setCartMessage(editingSku ? 'Inventory item updated.' : 'Inventory item created.')
      cancelInventoryEdit()
    } catch (saveError) {
      setInventoryError(saveError instanceof Error ? saveError.message : 'Could not save inventory.')
    } finally {
      setInventorySaving(false)
    }
  }

  async function archiveInventory(item) {
    if (!window.confirm('Archive ' + item.name + '? It can be restored later.')) return
    setInventoryError('')
    try {
      const result = await apiRequest('inventory/' + item.sku, { method: 'DELETE' })
      setInventory((current) => current.map((entry) => entry.sku === result.inventory.sku ? result.inventory : entry))
      setCartMessage(item.name + ' archived.')
    } catch (archiveError) {
      setInventoryError(archiveError instanceof Error ? archiveError.message : 'Could not archive inventory.')
    }
  }

  async function restoreInventory(item) {
    setInventoryError('')
    try {
      const result = await apiRequest('inventory/' + item.sku, { method: 'PATCH', body: { isActive: true } })
      setInventory((current) => current.map((entry) => entry.sku === result.inventory.sku ? result.inventory : entry))
      setCartMessage(item.name + ' restored.')
    } catch (restoreError) {
      setInventoryError(restoreError instanceof Error ? restoreError.message : 'Could not restore inventory.')
    }
  }

  function openProfile() {
    setProfileForm(profileFromUser(user))
    setProfileError('')
    setEditingProfile(false)
    setOpenPanel('profile')
  }

  function selectProfileImage(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProfileError('Choose a JPG, PNG, or WebP image.')
      return
    }

    const reader = new FileReader()
    reader.onload = (loadEvent) => {
      const image = new Image()
      image.onload = () => {
        const limit = 512
        const scale = Math.min(1, limit / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')

        if (!context) {
          setProfileError('Could not prepare that image. Please try another file.')
          return
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const profileImage = canvas.toDataURL('image/jpeg', 0.82)

        if (profileImage.length > 1100000) {
          setProfileError('That image is still too large. Please use a smaller image.')
          return
        }

        setProfileForm((current) => ({ ...current, profileImage }))
        setProfileError('')
      }
      image.onerror = () => setProfileError('Could not process that image. Please try another file.')
      image.src = typeof loadEvent.target?.result === 'string' ? loadEvent.target.result : ''
    }
    reader.onerror = () => setProfileError('Could not read that image. Please try another file.')
    reader.readAsDataURL(file)
  }

  async function saveProfile(event) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileError('')
    try {
      const result = await apiRequest('users/' + user.id, {
        method: 'PATCH',
        body: profileForm,
      })
      const savedUser = { ...result.user, profileImage: result.user.profileImage ?? profileForm.profileImage }
      onProfileUpdate(savedUser)
      setProfileForm(profileFromUser(savedUser))
      setEditingProfile(false)
      setCartMessage('Profile updated.')
    } catch (saveError) {
      setProfileError(saveError instanceof Error ? saveError.message : 'Could not update your profile.')
    } finally {
      setProfileSaving(false)
    }
  }

  async function confirmDeleteAccount() {
    setProfileDeleting(true)
    setProfileError('')
    try {
      await apiRequest('users/' + user.id, { method: 'DELETE' })
      setShowDeleteAccountDialog(false)
      onLogout('Your account has been permanently deleted.')
    } catch (deleteError) {
      setProfileError(deleteError instanceof Error ? deleteError.message : 'Could not delete your account.')
      setProfileDeleting(false)
    }
  }

  function placeOrder() {
    if (cart.length === 0) return
    setRecentOrders((orders) => [{
      id: Date.now(),
      items: cart.map((item) => ({ ...item })),
    }, ...orders].slice(0, 5))
    setCart([])
    setOrderMessage('Order placed! This demo does not send orders to a restaurant.')
  }

  const promoProduct = category === 'tea'
    ? { name: 'Tea Set', category: 'tea', price: 24.99, image: { file: 'crops/tea-promo.png' } }
    : { name: 'Nigiri Set', category: 'sushi', price: 22.99, image: { file: 'crops/sushi-feature.png' } }

  return (
    <main className={`menu-page menu-page--${category}`}>
      <MenuHeader
        category={category}
        setCategory={(nextCategory) => {
          setCategory(nextCategory)
          if (openPanel === 'profile') setOpenPanel('')
        }}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
        onCart={() => setOpenPanel('cart')}
        onToggleNav={() => setOpenPanel(openPanel === 'nav' ? '' : 'nav')}
      />
      {cartMessage && <p className="cart-toast" role="status">{cartMessage}</p>}
      {openPanel === 'profile' ? (
        <>
        <ProfilePage
          profile={profileForm}
          saving={profileSaving}
          deleting={profileDeleting}
          error={profileError}
          editing={editingProfile}
          onEdit={() => setEditingProfile(true)}
          onChange={setProfileForm}
          onImageChange={selectProfileImage}
          onClearImage={() => setProfileForm((current) => ({ ...current, profileImage: '' }))}
          onSave={saveProfile}
          onCancelEdit={() => {
            setProfileForm(profileFromUser(user))
            setProfileError('')
            setEditingProfile(false)
          }}
          onLogout={onLogout}
          onDeleteAccount={() => setShowDeleteAccountDialog(true)}
          recentOrders={recentOrders}
          onAdd={addToCart}
        />
        {showDeleteAccountDialog && <DeleteAccountDialog deleting={profileDeleting} onCancel={() => setShowDeleteAccountDialog(false)} onConfirm={confirmDeleteAccount} />}
        </>
      ) : category === 'sushi' && !query ? (
        <section className="sushi-layout" aria-label="Sushi menu">
          <div className="sushi-layout__main">
            <button type="button" className="sushi-feature" aria-label="View Nigiri set" onClick={() => setSelectedItem(promoProduct)} />
            <div className="sushi-small-grid">
              {sushiProducts.slice(0, 3).map((product) => (
                <ProductCard key={product.name} product={product} onSelect={setSelectedItem} onAdd={addToCart} />
              ))}
            </div>
          </div>
          <div className="sushi-right-list">
            {sushiProducts.slice(3).map((product) => (
              <HorizontalProductCard key={product.name} product={product} onSelect={setSelectedItem} onAdd={addToCart} />
            ))}
          </div>
        </section>
      ) : (
        <section className="menu-content" aria-label={`${category} menu`}>
          <div className="product-grid">
            {filteredProducts.map((product) => (
            <ProductCard
              key={`${product.category}-${product.name}`}
              product={product}
              showCategory={Boolean(query)}
              onSelect={setSelectedItem}
              onAdd={addToCart}
            />
            ))}
          {filteredProducts.length === 0 && <p className="no-results">No menu items match “{search}”.</p>}
          </div>
          {category === 'tea' && !query && (
            <aside className="promo-card">
              <ProductImage product={promoProduct} className="promo-card__image" />
              <div className="promo-card__copy">
                <h2>Tea</h2>
                <p className="promo-highlight">Set</p>
                <button type="button" className="promo-order" onClick={() => setSelectedItem(promoProduct)}>ORDER NOW</button>
                <strong>35% OFF</strong>
                <b>IN WEEKENDS</b>
              </div>
            </aside>
          )}
        </section>
      )}

      {selectedItem && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedItem(null)
        }}>
          <section className="item-dialog" role="dialog" aria-modal="true" aria-labelledby="item-title">
            <button className="modal-close" type="button" aria-label="Close item details" onClick={() => setSelectedItem(null)}>
              <Icon name="close" size={28} />
            </button>
            <ProductImage
              product={selectedItem}
              className={`item-hero-image${selectedItem.category === 'tea' ? ' item-hero-image--tea' : ''}`}
            />
            <h2 id="item-title">{selectedItem.name}</h2>
            <p className="item-description">
              {selectedItem.name === 'Sushi Boat'
                ? 'Set sail for flavor with our signature Sushi Boat! Loaded with melt-in-your-mouth salmon and tuna sashimi, hand-pressed nigiri, and our house-special maki rolls, this platter is crafted to impress. Ideal for date nights, family dinners, or group celebrations.'
                : `Enjoy our ${selectedItem.name}, freshly prepared with care and served with the signature Urban Roll flavor.`}
            </p>
            <div className="item-dialog__bottom">
              <strong>${selectedItem.price.toFixed(2)}</strong>
              <button className="add-button add-button--large" type="button" onClick={() => {
                addToCart(selectedItem)
                setSelectedItem(null)
              }}>add to cart</button>
            </div>
          </section>
        </div>
      )}

      {openPanel && openPanel !== 'profile' && (
        <div className="side-panel-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpenPanel('')
        }}>
          <aside className="side-panel" aria-label={openPanel === 'cart' ? 'Shopping cart' : 'Navigation'}>
            <button className="modal-close" type="button" aria-label="Close panel" onClick={() => setOpenPanel('')}>
              <Icon name="close" size={26} />
            </button>
            {openPanel === 'cart' ? (
              <CartPanel
                cart={cart}
                orderMessage={orderMessage}
                onChangeQuantity={changeQuantity}
                onRemoveItem={removeFromCart}
                onPlaceOrder={placeOrder}
              />
            ) : openPanel === 'inventory' ? (
              <InventoryPanel
                items={inventory}
                loading={inventoryLoading}
                error={inventoryError}
                filter={inventoryFilter}
                setFilter={setInventoryFilter}
                form={inventoryForm}
                setForm={setInventoryForm}
                editingSku={editingSku}
                saving={inventorySaving}
                onSave={saveInventory}
                onEdit={editInventory}
                onCancelEdit={cancelInventoryEdit}
                onArchive={archiveInventory}
                onRestore={restoreInventory}
              />
            ) : (
              <NavigationPanel
                onHome={() => { setCategory('tea'); setOpenPanel('') }}
                onTeaMenu={() => { setCategory('tea'); setOpenPanel('') }}
                onSushiMenu={() => { setCategory('sushi'); setOpenPanel('') }}
                onViewCart={() => setOpenPanel('cart')}
                onMyAccount={openProfile}
                onLogout={onLogout}
              />
            )}
          </aside>
        </div>
      )}
    </main>
  )
}

function App() {
  const [mode, setMode] = useState('login')
  const [category, setCategory] = useState('tea')
  const [notice, setNotice] = useState('')
  const [currentUser, setCurrentUser] = useState(null)

  function navigate(nextMode) {
    setNotice('')
    setMode(nextMode)
  }

  async function createAccount(newAccount) {
    await postApi('auth/register', newAccount)
    setNotice('Account created. Log in with your new username and password.')
    setMode('login')
  }

  async function login(credentials) {
    const result = await postApi('auth/login', credentials)
    setCurrentUser(result.user)
    setCategory('tea')
    setMode('menu')
  }

  if (mode === 'menu') {
    return (
      <MenuPage
        category={category}
        setCategory={setCategory}
        user={currentUser}
        onProfileUpdate={setCurrentUser}
        onLogout={(noticeMessage = 'You have been logged out.') => {
          setCurrentUser(null)
          setMode('login')
          setNotice(noticeMessage)
        }}
      />
    )
  }

  return (
    <>
      {notice && <div className="global-notice" role="status">{notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}><Icon name="close" size={18} /></button></div>}
      <AuthPage
        mode={mode}
        onLogin={login}
        onCreateAccount={createAccount}
        onNavigate={navigate}
      />
    </>
  )
}

export default App

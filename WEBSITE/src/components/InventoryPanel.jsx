export function InventoryPanel({
  items,
  loading,
  error,
  filter,
  setFilter,
  form,
  setForm,
  editingSku,
  saving,
  onSave,
  onEdit,
  onCancelEdit,
  onArchive,
  onRestore,
}) {
  const filteredItems = items.filter((item) => filter === 'all' || (filter === 'active' ? item.isActive : !item.isActive))

  return (
    <section className="inventory-panel" aria-labelledby="inventory-title">
      <div className="inventory-panel__heading">
        <div>
          <p className="inventory-panel__eyebrow">Staff tools</p>
          <h2 id="inventory-title">Inventory</h2>
        </div>
        <span className="inventory-panel__count">{items.filter((item) => item.isActive).length} active</span>
      </div>

      <form className="inventory-form" onSubmit={onSave}>
        <h3>{editingSku ? 'Edit ' + editingSku : 'Add menu item'}</h3>
        <div className="inventory-form__grid">
          <label>
            SKU
            <input value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value.toUpperCase() })} placeholder="TEA-MATCHA" disabled={Boolean(editingSku)} required />
          </label>
          <label>
            Name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Matcha" required />
          </label>
          <label>
            Category
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option value="tea">Tea</option>
              <option value="sushi">Sushi</option>
            </select>
          </label>
          <label>
            Price
            <input type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="9.99" required />
          </label>
          <label>
            Stock
            <input type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="0" required />
          </label>
          <label className="inventory-form__wide">
            Image file
            <input value={form.imageFile} onChange={(event) => setForm({ ...form, imageFile: event.target.value })} placeholder="crops/tea-sencha.png" required />
          </label>
        </div>
        <div className="inventory-form__actions">
          <button className="add-button" type="submit" disabled={saving}>{saving ? 'Saving...' : editingSku ? 'Save changes' : 'Add item'}</button>
          {editingSku && <button className="inventory-cancel" type="button" onClick={onCancelEdit} disabled={saving}>Cancel</button>}
        </div>
      </form>

      <div className="inventory-filter" role="group" aria-label="Filter inventory">
        <button className={filter === 'active' ? 'is-active' : ''} type="button" onClick={() => setFilter('active')}>Active</button>
        <button className={filter === 'archived' ? 'is-active' : ''} type="button" onClick={() => setFilter('archived')}>Archived</button>
        <button className={filter === 'all' ? 'is-active' : ''} type="button" onClick={() => setFilter('all')}>All</button>
      </div>

      {loading ? <p className="inventory-status">Loading inventory...</p> : error ? <p className="inventory-status inventory-status--error" role="alert">{error}</p> : (
        <ul className="inventory-list">
          {filteredItems.map((item) => (
            <li key={item.sku} className={item.isActive ? '' : 'is-archived'}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.sku} · {item.category} · {'$'}{item.price.toFixed(2)}</span>
              </div>
              <div className="inventory-list__actions">
                <b>{item.stock} in stock</b>
                {item.isActive ? (
                  <>
                    <button type="button" onClick={() => onEdit(item)}>Edit</button>
                    <button className="inventory-delete" type="button" onClick={() => onArchive(item)}>Archive</button>
                  </>
                ) : <button type="button" onClick={() => onRestore(item)}>Restore</button>}
              </div>
            </li>
          ))}
          {filteredItems.length === 0 && <li className="inventory-list__empty">No {filter === 'all' ? '' : filter} inventory items.</li>}
        </ul>
      )}
    </section>
  )
}

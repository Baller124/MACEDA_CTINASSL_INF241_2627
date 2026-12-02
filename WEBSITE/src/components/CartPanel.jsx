import { Icon } from './Icon'

export function CartPanel({
  cart,
  orderMessage,
  onChangeQuantity,
  onRemoveItem,
  onPlaceOrder,
}) {
  return (
    <>
      <h2>Your Cart</h2>
      {orderMessage && <p className="order-confirmation" role="status">{orderMessage}</p>}
      {cart.length === 0 ? (
        !orderMessage && <p className="empty-cart">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart-list">
            {cart.map((item) => (
              <li key={item.category + '-' + item.name} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <span className="cart-item__category">{item.category}</span>
                  <div className="quantity-control" aria-label={'Quantity for ' + item.name}>
                    <button type="button" aria-label={'Decrease ' + item.name + ' quantity'} onClick={() => onChangeQuantity(item, -1)}><Icon name="minus" size={15} /></button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={'Increase ' + item.name + ' quantity'} onClick={() => onChangeQuantity(item, 1)}><Icon name="plus" size={15} /></button>
                  </div>
                </div>
                <div className="cart-item__price">
                  <strong>{'$'}{(item.price * item.quantity).toFixed(2)}</strong>
                  <button className="remove-item" type="button" aria-label={'Remove ' + item.name + ' from cart'} onClick={() => onRemoveItem(item)}><Icon name="trash" size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
          <p className="cart-total">Total <strong>{'$'}{cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</strong></p>
          <button className="order-button" type="button" onClick={onPlaceOrder}>Order Now</button>
        </>
      )}
    </>
  )
}

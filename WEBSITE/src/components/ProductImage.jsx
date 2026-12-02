export function ProductImage({ product, className = '' }) {
  return (
    <div
      className={'product-image ' + className}
      role="img"
      aria-label={product.name + ' product'}
      style={{
        backgroundImage: 'url("/assets/' + product.image.file + '")',
        backgroundPosition: 'center',
      }}
    />
  )
}

export const teaProducts = [
  { name: 'Sencha', category: 'tea', price: 9.99, image: { file: 'crops/tea-sencha.png' } },
  { name: 'Gyokuro', category: 'tea', price: 8.99, image: { file: 'crops/tea-gyokuro.png' } },
  { name: 'Green tea', category: 'tea', price: 7.99, image: { file: 'crops/tea-green.png' } },
  { name: 'Tezumi', category: 'tea', price: 9.99, image: { file: 'crops/tea-tezumi.png' } },
  { name: 'Kabusecha', category: 'tea', price: 9.99, image: { file: 'crops/tea-kabusecha.png' } },
  { name: 'Futomaki', category: 'tea', price: 14.99, image: { file: 'crops/tea-futomaki.png' } },
]

export const sushiProducts = [
  { name: 'Inumaki', category: 'sushi', price: 9.99, image: { file: 'crops/sushi-inumaki.png' } },
  { name: 'Hosomaki', category: 'sushi', price: 9.99, image: { file: 'crops/sushi-hosomaki.png' } },
  { name: 'Futomaki', category: 'sushi', price: 14.99, image: { file: 'crops/sushi-futomaki.png' } },
  { name: 'Oshizushi', category: 'sushi', price: 25.99, image: { file: 'crops/sushi-oshizushi.png' } },
  { name: 'Sushi Boat', category: 'sushi', price: 29.99, image: { file: 'crops/sushi-boat.png' } },
  { name: 'Chirashi', category: 'sushi', price: 19.99, image: { file: 'crops/sushi-chirashi.png' } },
]

export const allProducts = [...teaProducts, ...sushiProducts]

import bcrypt from 'bcryptjs'
import express from 'express'
import mongoose from 'mongoose'
import { Inventory } from './models/Inventory.js'
import { User } from './models/User.js'

const app = express()
const port = Number(process.env.PORT) || 3001
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/urban_roll'

app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.get('/api/inventory', async (request, response, next) => {
  const { category, includeInactive } = request.query
  const filter = {}

  if (category !== undefined) {
    if (!['tea', 'sushi'].includes(category)) {
      response.status(400).json({ message: 'Category must be tea or sushi.' })
      return
    }
    filter.category = category
  }

  if (includeInactive !== 'true') filter.isActive = true

  try {
    const inventory = await Inventory.find(filter).sort({ category: 1, name: 1 }).lean()
    response.json({ inventory })
  } catch (error) {
    next(error)
  }
})

app.post('/api/inventory', async (request, response, next) => {
  const { sku, name, category, price, stock, imageFile } = request.body ?? {}

  if (![sku, name, category, imageFile].every((value) => typeof value === 'string')
    || !Number.isFinite(price)
    || !Number.isInteger(stock)
    || stock < 0) {
    response.status(400).json({
      message: 'sku, name, category, price, stock, and imageFile are required. Stock must be a whole number zero or greater.',
    })
    return
  }

  try {
    const inventory = await Inventory.create({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      price,
      stock,
      imageFile: imageFile.trim(),
    })

    response.status(201).json({ inventory })
  } catch (error) {
    if (error?.code === 11000) {
      response.status(409).json({ message: 'That SKU already exists.' })
      return
    }
    if (error?.name === 'ValidationError') {
      response.status(400).json({ message: error.message })
      return
    }
    next(error)
  }
})

app.patch('/api/inventory/:sku', async (request, response, next) => {
  const { name, category, price, stock, imageFile, isActive } = request.body ?? {}
  const update = {}

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      response.status(400).json({ message: 'Name must be a non-empty string.' })
      return
    }
    update.name = name.trim()
  }

  if (category !== undefined) {
    if (!['tea', 'sushi'].includes(category)) {
      response.status(400).json({ message: 'Category must be tea or sushi.' })
      return
    }
    update.category = category
  }

  if (price !== undefined) {
    if (!Number.isFinite(price) || price < 0) {
      response.status(400).json({ message: 'Price must be zero or greater.' })
      return
    }
    update.price = price
  }

  if (stock !== undefined) {
    if (!Number.isInteger(stock) || stock < 0) {
      response.status(400).json({ message: 'Stock must be a whole number that is zero or greater.' })
      return
    }
    update.stock = stock
  }

  if (imageFile !== undefined) {
    if (typeof imageFile !== 'string' || !imageFile.trim()) {
      response.status(400).json({ message: 'imageFile must be a non-empty string.' })
      return
    }
    update.imageFile = imageFile.trim()
  }

  if (isActive !== undefined) {
    if (typeof isActive !== 'boolean') {
      response.status(400).json({ message: 'isActive must be true or false.' })
      return
    }
    update.isActive = isActive
  }

  if (Object.keys(update).length === 0) {
    response.status(400).json({ message: 'Provide stock and/or isActive to update inventory.' })
    return
  }

  try {
    const item = await Inventory.findOneAndUpdate(
      { sku: request.params.sku.trim().toUpperCase() },
      update,
      { new: true, runValidators: true },
    )

    if (!item) {
      response.status(404).json({ message: 'Inventory item not found.' })
      return
    }

    response.json({ inventory: item })
  } catch (error) {
    next(error)
  }
})

app.delete('/api/inventory/:sku', async (request, response, next) => {
  try {
    const inventory = await Inventory.findOneAndUpdate(
      { sku: request.params.sku.trim().toUpperCase(), isActive: true },
      { isActive: false },
      { new: true },
    )

    if (!inventory) {
      response.status(404).json({ message: 'Active inventory item not found.' })
      return
    }

    response.json({ inventory, message: 'Inventory item archived.' })
  } catch (error) {
    next(error)
  }
})

function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName ?? '',
    mobile: user.mobile ?? '',
    deliveryAddress: user.deliveryAddress ?? '',
    profileImage: user.profileImage ?? '',
  }
}

app.post('/api/auth/register', async (request, response, next) => {
  const { username, email, password } = request.body ?? {}

  if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    response.status(400).json({ message: 'Username, email, and password are required.' })
    return
  }

  const normalizedUsername = username.trim().toLowerCase()
  const normalizedEmail = email.trim().toLowerCase()

  if (!/^[a-z0-9._-]{3,32}$/.test(normalizedUsername)) {
    response.status(400).json({ message: 'Username must be 3–32 characters and use letters, numbers, dots, underscores, or hyphens.' })
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    response.status(400).json({ message: 'Enter a valid email address.' })
    return
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    response.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 UTF-8 bytes.' })
    return
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
    })

    response.status(201).json({
      user: serializeUser(user),
    })
  } catch (error) {
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern ?? {})[0]
      response.status(409).json({
        message: field === 'email' ? 'An account with that email already exists.' : 'That username is already taken.',
      })
      return
    }

    next(error)
  }
})

app.post('/api/auth/login', async (request, response, next) => {
  const { identifier, password } = request.body ?? {}

  if (typeof identifier !== 'string' || typeof password !== 'string') {
    response.status(400).json({ message: 'Username/email and password are required.' })
    return
  }

  try {
    const normalizedIdentifier = identifier.trim().toLowerCase()
    const user = await User.findOne({
      $or: [{ username: normalizedIdentifier }, { email: normalizedIdentifier }],
    }).select('+passwordHash')

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      response.status(401).json({ message: 'That username/email and password do not match.' })
      return
    }

    response.json({
      user: serializeUser(user),
    })
  } catch (error) {
    next(error)
  }
})

app.patch('/api/users/:id', async (request, response, next) => {
  const { username, email, fullName, mobile, deliveryAddress, profileImage } = request.body ?? {}
  const update = {}

  if (username !== undefined) {
    if (typeof username !== 'string' || !/^[a-z0-9._-]{3,32}$/.test(username.trim().toLowerCase())) {
      response.status(400).json({ message: 'Username must be 3–32 characters and use letters, numbers, dots, underscores, or hyphens.' })
      return
    }
    update.username = username.trim().toLowerCase()
  }

  if (email !== undefined) {
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      response.status(400).json({ message: 'Enter a valid email address.' })
      return
    }
    update.email = normalizedEmail
  }

  for (const [field, value, maxLength, label] of [
    ['fullName', fullName, 100, 'Full name'],
    ['mobile', mobile, 32, 'Mobile number'],
    ['deliveryAddress', deliveryAddress, 250, 'Delivery address'],
  ]) {
    if (value === undefined) continue
    if (typeof value !== 'string') {
      response.status(400).json({ message: `${label} must be text.` })
      return
    }
    if (value.trim().length > maxLength) {
      response.status(400).json({ message: `${label} must be ${maxLength} characters or fewer.` })
      return
    }
    update[field] = value.trim()
  }

  if (profileImage !== undefined) {
    if (typeof profileImage !== 'string') {
      response.status(400).json({ message: 'Profile image must be text.' })
      return
    }
    if (profileImage && (!/^data:image\/(jpeg|png|webp);base64,/.test(profileImage) || profileImage.length > 1100000)) {
      response.status(400).json({ message: 'Use a JPG, PNG, or WebP profile image smaller than 750 KB.' })
      return
    }
    update.profileImage = profileImage
  }

  if (Object.keys(update).length === 0) {
    response.status(400).json({ message: 'Provide a username and/or email to update.' })
    return
  }

  try {
    const user = await User.findByIdAndUpdate(request.params.id, update, { new: true, runValidators: true })

    if (!user) {
      response.status(404).json({ message: 'User not found.' })
      return
    }

    response.json({
      user: serializeUser(user),
    })
  } catch (error) {
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern ?? {})[0]
      response.status(409).json({
        message: field === 'email' ? 'An account with that email already exists.' : 'That username is already taken.',
      })
      return
    }
    next(error)
  }
})

app.delete('/api/users/:id', async (request, response, next) => {
  try {
    const user = await User.findByIdAndDelete(request.params.id)

    if (!user) {
      response.status(404).json({ message: 'User not found.' })
      return
    }

    response.json({ message: 'Account deleted.' })
  } catch (error) {
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.parse.failed') {
    response.status(400).json({ message: 'Request body must be valid JSON.' })
    return
  }

  if (error?.type === 'entity.too.large') {
    response.status(413).json({ message: 'Request body is too large.' })
    return
  }

  console.error('API request failed:', error)
  response.status(500).json({ message: 'The server could not complete the request.' })
})

async function startServer() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
  await Promise.all([User.init(), Inventory.init()])
  await seedInventory()

  app.listen(port, '127.0.0.1', () => {
    console.log(`Urban Roll API listening at http://127.0.0.1:${port}`)
    console.log(`Connected to MongoDB database "${mongoose.connection.name}"`)
  })
}

async function seedInventory() {
  const inventory = [
    ['TEA-SENCHA', 'Sencha', 'tea', 9.99, 24, 'crops/tea-sencha.png'],
    ['TEA-GYOKURO', 'Gyokuro', 'tea', 8.99, 18, 'crops/tea-gyokuro.png'],
    ['TEA-GREEN', 'Green tea', 'tea', 7.99, 30, 'crops/tea-green.png'],
    ['TEA-TEZUMI', 'Tezumi', 'tea', 9.99, 16, 'crops/tea-tezumi.png'],
    ['TEA-KABUSECHA', 'Kabusecha', 'tea', 9.99, 20, 'crops/tea-kabusecha.png'],
    ['TEA-FUTOMAKI', 'Futomaki', 'tea', 14.99, 12, 'crops/tea-futomaki.png'],
    ['SUSHI-INUMAKI', 'Inumaki', 'sushi', 9.99, 20, 'crops/sushi-inumaki.png'],
    ['SUSHI-HOSOMAKI', 'Hosomaki', 'sushi', 9.99, 22, 'crops/sushi-hosomaki.png'],
    ['SUSHI-FUTOMAKI', 'Futomaki', 'sushi', 14.99, 15, 'crops/sushi-futomaki.png'],
    ['SUSHI-OSHIZUSHI', 'Oshizushi', 'sushi', 25.99, 10, 'crops/sushi-oshizushi.png'],
    ['SUSHI-BOAT', 'Sushi Boat', 'sushi', 29.99, 8, 'crops/sushi-boat.png'],
    ['SUSHI-CHIRASHI', 'Chirashi', 'sushi', 19.99, 14, 'crops/sushi-chirashi.png'],
  ]

  await Inventory.bulkWrite(
    inventory.map(([sku, name, category, price, stock, imageFile]) => ({
      updateOne: {
        filter: { sku },
        update: { $setOnInsert: { sku, name, category, price, stock, imageFile, isActive: true } },
        upsert: true,
      },
    })),
  )
}

startServer().catch((error) => {
  console.error('Could not start the Urban Roll API:', error)
  process.exitCode = 1
})

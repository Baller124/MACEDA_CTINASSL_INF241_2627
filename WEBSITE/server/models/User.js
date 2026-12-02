import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 32,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    mobile: {
      type: String,
      trim: true,
      maxlength: 32,
      default: '',
    },
    deliveryAddress: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    profileImage: {
      type: String,
      maxlength: 1100000,
      default: '',
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)

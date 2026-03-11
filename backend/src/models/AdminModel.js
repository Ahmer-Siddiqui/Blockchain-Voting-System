import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const BASE_URL = env('HOST_NAME');
const SECRET_KEY = env('JWT_SECRET');

const adminSchema = new mongoose.Schema(
  {
    profile: {
      type: String,
      default: null
    },
    name: {
      type: String,
      required: [true, 'Name is required']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true
    },
    password: {
      type: String,
      select: false,
      required: [true, 'Password is required']
    }
  },
  { timestamps: true }
);

// Methods
adminSchema.pre('save', async function (next) {
  try {
    if (!this.isModified('password')) {
      return next();
    }
    const hashedPassword = await bcrypt.hash(this.password, 10);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error);
  }
});

adminSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

adminSchema.methods.getJWTToken = function () {
  const credentials = {
    id: this._id,
    email: this.email,
    userType: 'admin'
  };

  return jwt.sign(credentials, SECRET_KEY, { expiresIn: '5h' });
};

adminSchema.methods.generateResetPasswordLink = function () {
  const payload = {
    id: this._id,
    email: this.email
  };
  const secret = SECRET_KEY + this.password;
  const token = jwt.sign(payload, secret, {
    expiresIn: '15m'
  });

  return `${
    BASE_URL?.startsWith('https')
      ? `${BASE_URL}/reset-password?id=${payload?.id}&token=${token}&module=admin`
      : BASE_URL?.startsWith('http')
        ? `${BASE_URL}/reset-password?id=${payload?.id}&token=${token}&module=admin`
        : `http://${BASE_URL}/reset-password?id=${payload?.id}&token=${token}&module=admin`
  }`;
};

adminSchema.methods.verifyResetPasswordToken = function (token) {
  const secret = SECRET_KEY + this.password;
  jwt.verify(token, secret, (err) => {
    if (err) {
      console.error('Error:', err);
      return false;
    }
  });
  return true;
};

const Admin = mongoose.model('Admin', adminSchema);
export default Admin;

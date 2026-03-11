import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const BASE_URL = env('HOST_NAME');
const SECRET_KEY = env('JWT_SECRET');

const electionCommissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const ElectionCommission = mongoose.model('ElectionCommission', electionCommissionSchema);
export default ElectionCommission;

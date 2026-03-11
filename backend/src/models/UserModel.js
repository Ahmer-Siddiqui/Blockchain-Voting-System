import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const BASE_URL = env('HOST_NAME');
const SECRET_KEY = env('JWT_SECRET');

const userSchema = new mongoose.Schema(
  {
    profilePic: {
      type: String,
      default: null
    },
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true,
      validate: {
        validator: function (value) {
          return value >= 18;
        },
        message: 'Age must be at least 18.'
      }
    },
    dateOfBirth: {
      type: Date,
      required: true
    },
    cnicNumber: {
      type: String,
      required: true,
      unique: true
    },
    address: {
      type: String,
      required: true
    },
    contactNumbers: [
      {
        type: String,
        required: true
      }
    ],
    email: {
      type: String,
      unique: true,
      default: null
    },
    password: {
      type: String,
      select: false,
      default: null
    },
    gender: {
      type: String,
      enum: {
        values: ['male', 'female', 'other'],
        message: 'Gender is either male, female, or other.'
      },
      default: 'male'
    },
    canVote: {
      type: Boolean,
      default: true
    },
    role: {
      type: [String],
      enum: {
        values: [
          'Voter',
          'ElectionCommission',
          'ElectionAgent',
          'Candidate',
          'PollingOfficer',
          'Founder'
        ],
        message:
          'Role must be one of Voter, ElectionCommission, ElectionAgent, Candidate, PollingOfficer, or Founder.'
      },
      default: ['Voter'],
      validate: {
        validator: function (value) {
          return value.length <= 2;
        },
        message: 'A user can have at most two roles.'
      }
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      default: null
    },
    voterStationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PollingStation',
      default: null
    },
    voterHash: {
      type: String,
      default: null
    },
    voterVerification: {
      deviceId: {
        type: String,
        unique: true,
        default: null
      },
      cnicPicture: {
        type: String,
        default: null
      },
      IsVoted: {
        type: Boolean,
        default: false
      }
    }
  },
  { timestamps: true }
);

// Methods
userSchema.pre('save', async function (next) {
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

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.getJWTToken = function (userRole = null) {
  const credentials = {
    id: this._id,
    email: this.email,
    userType: userRole
  };

  return jwt.sign(credentials, SECRET_KEY, { expiresIn: '5h' });
};

userSchema.methods.generateResetPasswordLink = function () {
  const payload = {
    id: this._id,
    email: this.email
  };
  const secret = SECRET_KEY + this.password;
  const token = jwt.sign(payload, secret, {
    expiresIn: '15m'
  });

  return `${BASE_URL}/reset-password?id=${payload?.id}&token=${token}`;
};

userSchema.methods.verifyResetPasswordToken = function (token) {
  const secret = SECRET_KEY + this.password;
  jwt.verify(token, secret, (err) => {
    if (err) {
      console.error('Error:', err);
      return false;
    }
  });
  return true;
};

const User = mongoose.model('User', userSchema);
export default User;

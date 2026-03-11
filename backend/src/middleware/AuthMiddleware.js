import jwt from 'jsonwebtoken';
import User from '../models/UserModel.js';
import Admin from '../models/AdminModel.js';
import ElectionCommission from '../models/ElectionCommissionModel.js';
import PollingOfficer from '../models/PollingOfficerModel.js';
import ElectionAgent from '../models/ElectionAgentModel.js';
import Candidate from '../models/CandidateModel.js';
import ErrorHandler from '../utils/apiHandlers/ErrorHandler.js';
import env from '../config/env.js';

const username = env('AUTH_USERNAME');
const password = env('AUTH_PASSWORD');
const JWT_SECRET = env('JWT_SECRET');

const isAuthenticated = async (req, res, next) => {
  try {
    const tokenHeader = req.header('Authorization')?.trim();

    if (!tokenHeader) {
      return ErrorHandler('Unauthorized: Token not provided', 401, res);
    }
    const [tokenType, token] = tokenHeader.split(' ');

    if (tokenType !== 'Bearer' || !token) {
      return ErrorHandler('Unauthorized: Invalid token format', 401, res);
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.userType === 'user') {
      req.user = await User.findById(decoded.id);
      if (!req.user) return ErrorHandler('Unauthorized: User not found', 401, res);
      req.user.userType = 'user';
    }

    if (decoded.userType === 'admin') {
      req.user = await Admin.findById(decoded.id);
      if (!req.user) return ErrorHandler('Unauthorized: Admin not found', 401, res);
      req.user.userType = 'admin';
    }

    if (decoded.userType === 'election-commission') {
      const user = await User.findOne({ _id: decoded.id, role: 'ElectionCommission' }).select(
        '-password'
      );
      if (!user) return ErrorHandler('Unauthorized: User not found', 401, res);

      const electionCommission = await ElectionCommission.findOne({ userId: user._id });
      if (!electionCommission)
        return ErrorHandler('Unauthorized: Election Commission not found', 401, res);

      req.user = {
        ...(user?.toObject?.() || user), // Ensures plain object format if using Mongoose
        ...(electionCommission?.toObject?.() || electionCommission),
        userType: 'election-commission'
      };
    }

    if (decoded.userType === 'election-agent') {
      const user = await User.findOne({ _id: decoded.id, role: 'ElectionAgent' }).select(
        '-password'
      );
      if (!user) return ErrorHandler('Unauthorized: User not found', 401, res);

      const electionAgent = await ElectionAgent.findOne({ userId: user._id });
      if (!electionAgent) return ErrorHandler('Unauthorized: Election Agent not found', 401, res);

      req.user = {
        ...(user?.toObject?.() || user), // Ensures plain object format if using Mongoose
        ...(electionAgent?.toObject?.() || electionAgent),
        userType: 'election-agent'
      };
    }

    if (decoded.userType === 'candidate') {
      const user = await User.findOne({ _id: decoded.id, role: 'Candidate' });
      if (!user) return ErrorHandler('Unauthorized: User not found', 401, res);

      const candidate = await Candidate.findOne({ userId: user._id });

      req.user = {
        ...(user?.toObject?.() || user),
        userId: user?._id,
        ...(candidate?.toObject?.() || candidate),
        userType: 'candidate'
      };
    }

    if (decoded.userType === 'polling-officer') {
      const user = await User.findOne({ _id: decoded.id, role: 'PollingOfficer' }).select(
        '-password'
      );
      if (!user) return ErrorHandler('Unauthorized: User not found', 401, res);

      const pollingOfficer = await PollingOfficer.findOne({ userId: user._id });
      if (!pollingOfficer) return ErrorHandler('Unauthorized: PollingOfficer not found', 401, res);

      req.user = {
        ...(user?.toObject?.() || user), // Ensures plain object format if using Mongoose
        ...(pollingOfficer?.toObject?.() || pollingOfficer),
        userType: 'polling-officer'
      };
    }

    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    if (error.name === 'TokenExpiredError')
      return ErrorHandler('Unauthorized: Token expired', 401, res);
    return ErrorHandler('Forbidden: Invalid token', 403, res);
  }
};

// // Main Modules Middleware

const isAdmin = (req, res, next) => {
  if (req.user.userType === 'admin') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not admin!", 401, res);
  }
};

const isElectionCommission = (req, res, next) => {
  if (req.user.userType === 'election-commission') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not election commission!", 401, res);
  }
};

const isPollingOfficer = (req, res, next) => {
  if (req.user.userType === 'polling-officer') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not polling officer!", 401, res);
  }
};
const isElectionAgent = (req, res, next) => {
  if (req.user.userType === 'election-agent') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not election agent!", 401, res);
  }
};
const isCandidate = (req, res, next) => {
  if (req.user.userType === 'candidate' && req.user?.status === 'approved') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not candidate!", 401, res);
  }
};
const isVoter = (req, res, next) => {
  if (req.user.userType === 'voter') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not voter!", 401, res);
  }
};
const isUser = (req, res, next) => {
  if (req.user.userType === 'user') {
    next();
  } else {
    return ErrorHandler("Unauthorized: You're not user!", 401, res);
  }
};

// Super-Admin Middleware
const SuperAuth = async (req, res, next) => {
  const tokenHeader = req.header('Authorization')?.trim();

  if (!tokenHeader.startsWith('Basic ')) {
    return ErrorHandler('Unauthorized: Invalid auth format', 401, res);
  }

  const base64Credentials = tokenHeader.split(' ')[1];
  const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
  const [USERNAME, PASSWORD] = credentials.split(':');

  if (USERNAME == username && PASSWORD == password) {
    return next();
  }

  return ErrorHandler('Invalid credentials', 401, res);
};

export {
  isAuthenticated,
  // Main Modules Middleware
  isAdmin,
  isElectionCommission,
  isPollingOfficer,
  isElectionAgent,
  isCandidate,
  isVoter,
  // Sub-Modules Middleware
  isUser,
  // Super-Admin Middleware
  SuperAuth
};

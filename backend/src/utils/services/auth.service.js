import User from '../../models/UserModel.js';
import Admin from '../../models/AdminModel.js';
import ElectionCommission from '../../models/ElectionCommissionModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import Election from '../../models/ElectionModel.js';

class AuthService {
  static async login(email, password, role) {
    let user;

    if (role === 'admin') {
      user = await Admin.findOne({ email }).select('+password');
      if (!user) throw new Error('Admin not found!');
    } else {
      // For other roles, check User model
      const query = { email };
      if (role) query.role = role; // If role is specified, ensure user has it

      user = await User.findOne(query).select('+password');
      if (!user) throw new Error(`${role || 'User'} not found!`);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new Error('Invalid credentials');

    const jwtToken = user.getJWTToken(role);
    return jwtToken;
  }

  static async getCredentials(userId, role, userType) {
    let user;
    let electionId;

    const latestElection = await Election.findOne().sort({ createdAt: -1 });
    electionId = latestElection?._id;

    if (role === 'admin') {
      user = await Admin.findById(userId).select('profile email name').lean();
      if (!user) throw new Error('Admin credentials not found');
    } else if (role === 'election-commission') {
      user = await ElectionCommission.findById(userId)
        .populate('userId', 'profilePic firstName lastName email contactNumbers')
        .select('_id')
        .lean();
      if (!user) throw new Error('ElectionCommission credentials not found');

      // Flatten structure for EC
      return { ...user?.userId, _id: user?._id, userType, electionId };
    } else if (role === 'polling-officer') {
      user = await PollingOfficer.findById(userId)
        .populate('userId', 'profilePic firstName lastName email contactNumbers')
        .select('_id electionId')
        .lean();
      if (!user) throw new Error('Polling Officer credentials not found');

      // Flatten structure for PO
      return {
        ...user.userId,
        _id: user?._id,
        userType,
        electionId: user.electionId || electionId
      };
    } else {
      // Default user case if needed
      user = await User.findById(userId).lean();
      if (!user) throw new Error('User not found');
    }

    return { ...user, userType, electionId };
  }
}

export default AuthService;

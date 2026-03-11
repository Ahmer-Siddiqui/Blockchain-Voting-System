import User from '../../models/UserModel.js';

class VoterService {
  static async findUserByEmail(email) {
    return await User.findOne({ email });
  }

  static async findUserById(id) {
    return await User.findById(id);
  }
}

export default VoterService;

// // Models
import ElectionCommission from '../../models/ElectionCommissionModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';
// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import env from '../../config/env.js';
import { validateRequiredFields, isExistingObjectId } from '../../utils/helperFunctions.js';

const hostName = env('HOST_NAME');

// // Auth
const login = async (req, res) => {
  const { email, password } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, ['email', 'password']);
  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 400, res);

  const user = await User.findOne({ email }).select('+password');
  if (!user) return ErrorHandler('ElectionCommission not found!', 400, res);

  if (!user?.role?.includes('ElectionCommission'))
    return ErrorHandler('You are not authorized to login!', 400, res);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken('election-commission');
  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const getCredentials = async (req, res) => {
  const id = req.user._id;
  const latestElection = await Election.findOne().sort({ createdAt: -1 });
  const electionId = latestElection?._id;

  const user = await ElectionCommission.findById(id)
    .populate('userId', 'profilePic firstName lastName email contactNumbers')
    .select('_id')
    .lean();

  if (!user) return ErrorHandler('ElectionCommission credentials not found', 404, res);

  return SuccessHandler(
    { ...user?.userId, _id: user?._id, userType: req?.user?.userType, electionId },
    200,
    res,
    `ElectionCommission credentials retrieved!`
  );
};

const assignOrRemoveUserRole = async (req, res) => {
  const { userId } = req.params;
  const ec = req.user._id;
  const { role, electionId } = req.body; // expected: "PollingOfficer" , "Candidate"

  const isElectionId = await isExistingObjectId(Election, electionId);
  if (!isElectionId) return ErrorHandler('Election not Found', 400, res);

  if (!['PollingOfficer', 'Candidate'].includes(role)) {
    // Work for candidate
    return ErrorHandler('Invalid role. Allowed roles: PollingOfficer, Candidate', 400, res);
  }

  // Step 1: Find user
  let user = await User.findById(userId);
  if (!user) return ErrorHandler('User not found', 404, res);

  const hasRole = user.role.includes(role);

  // Step 2: Handle removal
  if (hasRole) {
    // Remove from user roles
    user.role = user.role.filter((r) => r !== role);

    await user.save();
    return SuccessHandler(user, 200, res, `${role} role removed successfully`);
  }

  // Step 3: Handle addition
  if (user.role.length >= 2) {
    return ErrorHandler('User cannot have more than 2 roles (Voter + another role)', 400, res);
  }

  if (role === 'PollingOfficer') {
    const pollingOfficer = await PollingOfficer.findOne({ userId });

    if (!pollingOfficer) {
      // Add to ElectionAgent if the role is being added to User
      const response = await PollingOfficer.create({
        userId,
        electionId,
        createdBy: ec
      });
      if (!response) return ErrorHandler('Polling Officer not created', 400, res);
    }
  }
  // Add role to user
  user.role.push(role);
  user = await user.save();

  if (!user.role.includes(role))
    return ErrorHandler(`Failed to assign ${role} role to user`, 500, res);

  return SuccessHandler(user, 200, res, `${role} role assigned successfully`);
};

const generateRoleLink = async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) return ErrorHandler('User not found', 404, res);

  return SuccessHandler(
    `${hostName}/register-user?userId=${userId}`,
    200,
    res,
    'Role assigned successfully'
  );
};

const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('-password');

  if (!user) return ErrorHandler('ElectionCommission email not found', 403, res);

  const url = user.generateResetPasswordLink();

  const response = await sendMail('Your Forget Link', email, { url }, 'forget');

  if (response?.status)
    return SuccessHandler(null, 200, res, `ElectionCommission email retrieved!`);

  return ErrorHandler('Internal server error', 500, res);
};

const resetPassword = async (req, res) => {
  const { id, token } = req.params;
  const password = req.body.password;

  if (!id || !token) return ErrorHandler('Token and user id are required! ', 403, res);
  if (!password) return ErrorHandler('Password is required! ', 403, res);
  if (password?.length < 6) return ErrorHandler('Password length should be atleast six!', 403, res);

  const user = await User.findById(id);
  if (!user) return ErrorHandler('ElectionCommission email not found', 403, res);

  const tokenVerified = user.verifyResetPasswordToken(token);
  if (!tokenVerified) return ErrorHandler('Verification token not verified!', 403, res);

  user.password = password;
  await user.save();

  return SuccessHandler(null, 200, res, `ElectionCommission password updated!`);
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!(currentPassword && newPassword))
    return ErrorHandler('Please give both current and new password', 400, res);

  if (newPassword.length < 6)
    return ErrorHandler('New password are less than 6 character', 400, res);
  if (currentPassword === newPassword)
    return ErrorHandler('Both current and new password are same', 400, res);

  const user = await User.findById(req?.user?.userId).select('+password');
  if (!user) return ErrorHandler('ElectionCommission not found', 403, res);

  const checkPassword = await user.comparePassword(currentPassword);
  if (!checkPassword) return ErrorHandler('Wrong Current Password', 400, res);

  user.password = newPassword;
  user.save();

  return SuccessHandler(null, 200, res, `Password has updated!`);
};

export default {
  login,
  getCredentials,
  assignOrRemoveUserRole,
  generateRoleLink,
  forgetPassword,
  resetPassword,
  changePassword
};

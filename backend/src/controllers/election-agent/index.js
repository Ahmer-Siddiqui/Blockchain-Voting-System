// Models
import ElectionAgent from '../../models/ElectionAgentModel.js';
import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';
// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';
import sendMail from '../../utils/sendMail/index.js';
import { saveFile, deleteFile } from '../../utils/storageHandler/index.js';

const login = async (req, res) => {
  const { email, password } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, ['email', 'password']);

  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 400, res);

  const user = await User.findOne({ email, role: 'ElectionAgent' }).select('+password');
  if (!user) return ErrorHandler('ElectionAgent not found!', 400, res);

  if (!user?.role?.includes('ElectionAgent'))
    return ErrorHandler('You are not authorized to login!', 400, res);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken('election-agent');
  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const getCredentials = async (req, res) => {
  const id = req.user._id;

  const user = await ElectionAgent.findById(id)
    .populate('userId', 'profilePic firstName lastName email contactNumbers')
    .select('_id electionId')
    .lean();

  if (!user) return ErrorHandler('Election Agent credentials not found', 403, res);

  const latestElection = await Election.findOne().sort({ createdAt: -1 });
  const electionId = latestElection?._id;

  return SuccessHandler(
    { ...user.userId, _id: user?._id, userType: req?.user?.userType, electionId },
    200,
    res,
    `Election Agent credentials retrieved!`
  );
};
const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('-password');

  if (!user) return ErrorHandler('ElectionAgent email not found', 403, res);

  const url = user.generateResetPasswordLink();

  const response = await sendMail('Your Forget Link', email, { url }, 'forget');

  if (response?.status) return SuccessHandler(null, 200, res, `ElectionAgent email retrieved!`);

  return ErrorHandler('Internal server error', 500, res);
};

const resetPassword = async (req, res) => {
  const { id, token } = req.params;
  const password = req.body.password;

  if (!id || !token) return ErrorHandler('Token and user id are required! ', 403, res);
  if (!password) return ErrorHandler('Password is required! ', 403, res);
  if (password?.length < 6) return ErrorHandler('Password length should be atleast six!', 403, res);

  const user = await User.findById(id);
  if (!user) return ErrorHandler('ElectionAgent email not found', 403, res);

  const tokenVerified = user.verifyResetPasswordToken(token);
  if (!tokenVerified) return ErrorHandler('Verification token not verified!', 403, res);

  user.password = password;
  await user.save();

  return SuccessHandler(null, 200, res, `ElectionAgent password updated!`);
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
  if (!user) return ErrorHandler('ElectionAgent not found', 403, res);

  const checkPassword = await user.comparePassword(currentPassword);
  if (!checkPassword) return ErrorHandler('Wrong Current Password', 400, res);

  user.password = newPassword;
  user.save();

  return SuccessHandler(null, 200, res, `Password has updated!`);
};

export default {
  changePassword,
  login,
  getCredentials,
  forgetPassword,
  resetPassword
};

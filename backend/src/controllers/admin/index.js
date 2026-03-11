// Models
import Admin from '../../models/AdminModel.js';
import ElectionCommission from '../../models/ElectionCommissionModel.js';
import User from '../../models/UserModel.js';
// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import sendMail from '../../utils/sendMail/index.js';
import { deleteFile, saveFile } from '../../utils/storageHandler/index.js';
import { uploadFileHelper } from '../utils/helpers/api/upload.helper.js';
import env from '../../config/env.js';
import Election from '../../models/ElectionModel.js';
const HOSTNAME = env('HOST_NAME');

const create = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return ErrorHandler('Please provide all required fields', 400, res);
  }

  const user = await Admin.findOne({ email });
  if (user) return ErrorHandler('Admin already exists', 400, res);

  if (password.length < 6) {
    return ErrorHandler('Your password length should be atleast six!', 400, res);
  }

  const response = await Admin.create({ name, email, password });
  if (!response) return ErrorHandler('Internal server error', 500, res);
  // const response = await sendMail(
  //   "Welcome",
  //   email,
  //   { name, email, userType: "admin" },
  //   "welcome"
  // );

  // if (!response.status) {
  //   return ErrorHandler(response.message, 404, res);
  // }

  return SuccessHandler(null, 201, res, 'Admin registered successfully');
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return ErrorHandler('Please provide email and password', 400, res);

  const user = await Admin.findOne({ email }).select('+password');

  if (!user) return ErrorHandler('Admin not found!', 400, res);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken();
  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const getCredentials = async (req, res) => {
  const id = req.user._id;
  const user = await Admin.findById(id).select('profile email name').lean();
  if (!user) return ErrorHandler('Admin credentials not found', 403, res);

  const latestElection = await Election.findOne().sort({ createdAt: -1 });
  const electionId = latestElection?._id;

  return SuccessHandler(
    { ...user, userType: req?.user?.userType, electionId },
    200,
    res,
    `Admin credentials retrieved!`
  );
};

const getAdmins = async (req, res) => {
  const users = await Admin.find().select('-password -__v');
  if (users.length === 0) {
    return ErrorHandler('Admin credentials not found', 403, res);
  }
  return SuccessHandler(users, 200, res, `Admins credential retrieved!`);
};

const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const user = await Admin.findOne({ email }).select('-password');

  if (!user) return ErrorHandler('Admin email not found', 403, res);

  const url = user.generateResetPasswordLink();

  const response = await sendMail('Your Forget Link', email, { url }, 'forget');

  if (response?.status) return SuccessHandler(null, 200, res, `Admin email retrieved!`);

  return ErrorHandler('Internal server error', 500, res);
};

const resetPassword = async (req, res) => {
  const { id, token } = req.params;
  const password = req.body.password;

  if (!id || !token) return ErrorHandler('Token and user id are required! ', 403, res);
  if (!password) return ErrorHandler('Password is required! ', 403, res);
  if (password?.length < 6) return ErrorHandler('Password length should be atleast six!', 403, res);

  const user = await Admin.findById(id);
  if (!user) return ErrorHandler('Admin email not found', 403, res);

  const tokenVerified = user.verifyResetPasswordToken(token);
  if (!tokenVerified) return ErrorHandler('Verification token not verified!', 403, res);

  user.password = password;
  await user.save();

  return SuccessHandler(null, 200, res, `Admin password updated!`);
};

const deleteAdmin = async (req, res) => {
  const userId = req.params.id;
  if (!userId) return ErrorHandler('Please provide Admin id.', 400, res);

  const user = await Admin.findById(userId).select('-password');
  if (!user) {
    return ErrorHandler('Admin not found', 403, res);
  }

  await Admin.findByIdAndDelete(userId);

  return SuccessHandler(null, 200, res, `Admin Delete Successfully!`);
};

const updateCredentials = async (req, res) => {
  const { name } = req.body;
  const user = req.user;

  if (!name) return ErrorHandler('Please provide name.', 400, res);
  user.name = name;
  user.save();

  return SuccessHandler(null, 200, res, `Admin Credentials Updated!`);
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!(currentPassword && newPassword))
    return ErrorHandler('Please give both current and new password', 400, res);

  if (newPassword.length < 6)
    return ErrorHandler('New password are less than 6 character', 400, res);
  if (currentPassword === newPassword)
    return ErrorHandler('Both current and new password are same', 400, res);

  const user = await Admin.findById(req?.user?._id).select('+password');
  if (!user) return ErrorHandler('Admin not found', 403, res);

  const checkPassword = await user.comparePassword(currentPassword);
  if (!checkPassword) return ErrorHandler('Wrong Current Password', 400, res);

  user.password = newPassword;
  user.save();

  return SuccessHandler(null, 200, res, `Password has updated!`);
};

const updateProfile = async (req, res) => {
  if (req.files) {
    const { profile } = req.files;

    // Delete profile if exist.
    if (req.user.profile) {
      const deleted = await deleteFile({
        fileUrl: req.user.profile,
        fileDirname: 'admin/profiles',
        public: true
      });

      if (!deleted.success) return ErrorHandler(deleted.error, 400, res);
    }

    // Upload new profile to storage.
    const uploaded = await saveFile({
      file: profile,
      fileDirname: 'admin/profiles',
      public: true,
      allowedTypes: 'image'
    });

    if (!uploaded.success) return ErrorHandler(uploaded.error, 400, res);
    req.user.profile = uploaded.fileUrl;

    await req.user.save();

    return SuccessHandler(
      { profile: uploaded.fileUrl },
      200,
      res,
      `Merchant credentials retrieved!`
    );
  }
  return ErrorHandler(null, 400, res, `Admin File must provide!`);
};

const assignOrRemoveElectionCommissionRole = async (req, res) => {
  const { userId } = req.params;
  const adminId = req.user._id;
  // Step 1: Find the user
  const user = await User.findById(userId);
  if (!user) return ErrorHandler('User not found', 404, res);

  // Step 2: Determine whether to add or remove the role in User model
  const hasRole = user.role.includes('ElectionCommission');
  const updateUser = hasRole
    ? { $pull: { role: 'ElectionCommission' } }
    : { $addToSet: { role: 'ElectionCommission' } };

  // Step 3: Update the User model
  const updatedUser = await User.findByIdAndUpdate(userId, updateUser, {
    new: true,
    runValidators: true
  }).select('-password -__v'); // optional: exclude sensitive fields

  if (!updatedUser) return ErrorHandler('Failed to toggle user role', 500, res);

  let message = hasRole
    ? 'ElectionCommission role removed successfully'
    : 'ElectionCommission role assigned successfully';
  const ec = await ElectionCommission.findOne({ userId });

  if (!ec) {
    // Add to ElectionCommission if the role is being added to User
    const response = await ElectionCommission.create({
      userId,
      createdBy: adminId
    });
    if (!response) return ErrorHandler('Election-Commission not created', 400, res);
  }

  return SuccessHandler(null, 200, res, message);
};

const generateRoleLink = async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) return ErrorHandler('User not found', 404, res);

  return SuccessHandler(
    `${HOSTNAME}/register-user?userId=${userId}`,
    200,
    res,
    'Role assigned successfully'
  );
};

const uploadAsset = async (req, res) => {
  const { fileDirName } = req.body;
  const file = req?.files?.file; // expecting "file" field in form-data
  if (!file) return ErrorHandler('File is required.', 400, res);
  if (!fileDirName) return ErrorHandler('fileDirName is required.', 400, res);

  const uploaded = await uploadFileHelper({
    file,
    fileDirname: fileDirName,
    isPublic: true
  });
  if (!uploaded || !uploaded.success) {
    return ErrorHandler(uploaded?.error || 'File upload failed', 400, res);
  }

  return SuccessHandler(
    { fileUrl: uploaded.fileUrl, fileName: uploaded.fileName },
    201,
    res,
    `File uploaded successfully.`
  );
};

// Voters

const getVoters = async (req, res) => {
  const voter = await User.find()
    .populate({
      path: 'voterStationId',
      select: 'name'
    })
    .select('-__v -updatedAt -createdAt -role');

  return SuccessHandler(voter, 200, res, 'Voter retrieved successfully');
};

export default {
  create,
  forgetPassword,
  resetPassword,
  login,
  getCredentials,
  assignOrRemoveElectionCommissionRole,
  generateRoleLink,
  getAdmins,
  deleteAdmin,
  updateCredentials,
  changePassword,
  updateProfile,
  uploadAsset,
  getVoters
};

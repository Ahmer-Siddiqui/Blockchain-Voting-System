// Models
import User from '../../models/UserModel.js';
import Candidate from '../../models/CandidateModel.js';
import Election from '../../models/ElectionModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';
import { uploadFileHelper } from '../utils/helpers/api/upload.helper.js';
import sendMail from '../../utils/sendMail/index.js';
import bcrypt from 'bcrypt';
import env from '../../config/env.js';

const hostName = env('HOST_NAME');

const signUp = async (req, res) => {
  const {
    firstName,
    lastName,
    age,
    dateOfBirth,
    cnicNumber,
    address,
    contactNumbers,
    email,
    password,
    gender
  } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, [
    'firstName',
    'lastName',
    'age',
    'dateOfBirth',
    'cnicNumber',
    'address',
    'contactNumbers',
    'email',
    'password',
    'gender'
  ]);
  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 404, res);

  let user = await User.findOne({ email });

  if (user) return ErrorHandler('User already exists', 400, res);

  if (password.length < 6) {
    return ErrorHandler('Your password length should be atleast six!', 400, res);
  }

  const response = await User.create({
    firstName,
    lastName,
    age,
    dateOfBirth,
    cnicNumber,
    address,
    contactNumbers,
    email,
    password,
    gender
  });
  if (!response) return ErrorHandler('Internal server error', 500, res);

  return SuccessHandler(null, 201, res, 'User registered successfully');
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return ErrorHandler('Please provide email and password', 400, res);
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user) return ErrorHandler('User not found!', 400, res);
  if (user?.isDeleted == true)
    return ErrorHandler('User not found!', 400, res, { isModalShow: true });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken();

  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const updateProfile = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return ErrorHandler('Please provide email and password', 400, res);
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user) return ErrorHandler('User not found!', 400, res);

  if (!email || !password || !firstName || !lastName || !profile || !cnicNumber) {
    return ErrorHandler('Please provide all fields', 400, res);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken();

  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const getCredentials = async (req, res) => {
  const user = req.user.toObject();

  // Validations:
  const requiredFieldsArr = ['firstName', 'lastName', 'email', 'password', 'cnicNumber'];
  const validationErrorMessage = validateRequiredFields(user, requiredFieldsArr);
  delete user.password;
  if (validationErrorMessage)
    return SuccessHandler(
      { ...user, isProfileCompleted: false },
      200,
      res,
      `User credentials retrieved!`
    );
  if (!validationErrorMessage)
    return SuccessHandler(
      { ...user, isProfileCompleted: true },
      200,
      res,
      `User credentials retrieved!`
    );
  // return ErrorHandler(validationErrorMessage, 400, res);
  if (!user) {
    return ErrorHandler('User credentials not found', 403, res);
  }
};

const setPassword = async (req, res) => {
  const { password } = req.body;
  const userId = req.user.id;
  const user = await User.findById(userId);
  if (!user) {
    return ErrorHandler('User not found', 403, res);
  }

  // Set the new password and save
  user.password = password;
  await user.save();
  return SuccessHandler(null, 200, res, `User password updated!`);
};

const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('-password');

  if (!user) return ErrorHandler('User email not found', 403, res);

  const jwtToken = user.getJWTToken();
  const url = `${hostName}/set-password?token=${jwtToken}`;

  const response = await sendMail('Your Forget Link', email, { url }, 'forget');

  if (response.status) {
    return SuccessHandler(null, 200, res, `User email retrieved!`);
  }

  return ErrorHandler('Internal server error', 500, res);
};

const registerUser = async (req, res) => {
  const { userId, email, password, contactNumbers } = req.body;

  const user = await User.findById(userId).select('+password');
  if (!user) return ErrorHandler('User not found', 404, res);

  if (user.email || user.password || user.contactNumbers.length !== 0)
    return ErrorHandler('Already have email, password, and contact number', 400, res);

  if (!email || !password || !contactNumbers)
    return ErrorHandler('Please provide all required fields', 400, res);

  const [hasRole] = user.role.filter((role) => role !== 'Voter');
  if (!hasRole) return ErrorHandler(`Role Not Found`, 404, res);

  const hashedPassword = await bcrypt.hash(password, 10);

  const userRole = await User.findByIdAndUpdate(
    userId,
    {
      email,
      password: hashedPassword,
      contactNumbers
    },
    { runValidators: true, new: true }
  );
  if (!userRole) return ErrorHandler('User role not updated', 400, res);

  return SuccessHandler(null, 201, res, `${hasRole} register successfully`);
};

const uploadAsset = async (req, res) => {
  const { fileDirName } = req.body;

  if (!fileDirName) return ErrorHandler('fileDirName is required.', 400, res);
  if (fileDirName !== 'party/symbols')
    return ErrorHandler('Invalid fileDirName. Must be one of: party/symbols', 400, res);
  const file = req?.files?.file; // expecting "file" field in form-data
  if (!file) return ErrorHandler('File is required.', 400, res);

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

const getDistrictVoters = async (req, res) => {
  const result = await User.aggregate([
    // Join voter stations
    {
      $lookup: {
        from: 'pollingstations', // collection name (IMPORTANT: plural & lowercase)
        localField: 'voterStationId',
        foreignField: '_id',
        as: 'voterStation'
      }
    },

    // Convert array to object
    { $unwind: '$voterStation' },

    // Group by districtId and count voters
    {
      $group: {
        _id: '$voterStation.districtId',
        totalVoters: { $sum: 1 }
      }
    },

    // Optional: rename fields
    {
      $project: {
        _id: 0,
        districtId: '$_id',
        totalVoters: 1
      }
    }
  ]);

  return SuccessHandler(result, 200, res, 'District voters counted successfully');
};

const resultDashboard = async (req, res) => {
  const candidates = await Candidate.find({ status: 'approved' })
    .populate('partyId', '-founder -__v -updatedAt -createdAt -approvedBy -createdBy')
    .populate('userId', 'firstName lastName')
    .populate('districtIds', 'name')
    .select(
      '-documents -electionId -rejectionReason -__v -createdAt -updatedAt -approvedBy -status'
    );

  return SuccessHandler(candidates, 200, res, 'Result found successfully');
};

const getCurrentElection = async (req, res) => {
  const result = await Election.findOne({
    status: { $in: ['running', 'completed'] }
  })
    .sort({ startDate: -1 })
    .select('-description -__v -createdAt -updatedAt -approvedBy -createdBy');

  if (!result) return ErrorHandler('No running election found', 404, res);
  return SuccessHandler(result, 200, res, 'Current election found successfully');
};

const getPartyVotes = async (req, res) => {
  const result = await Candidate.find({ status: 'approved' })
    .populate('partyId', '-position -founder -__v -updatedAt -createdAt -approvedBy -createdBy')
    .select(
      '-documents -userId -electionId -districtIds -rejectionReason -__v -createdAt -updatedAt -approvedBy -status'
    )
    .lean();

  if (!result || result?.length === 0) return ErrorHandler('No party votes found', 404, res);

  // Aggregate votes by party name and position
  const voteMap = {};

  result.forEach((candidate) => {
    const partyName = candidate?.partyId?.name;
    const partySymbol = candidate?.partyId?.symbol;
    const position = candidate?.position;
    const votesCount = candidate?.voters?.length;

    // Use a unique key for each party + position combination
    const key = `${partyName}_${position}`;

    if (!voteMap[key]) {
      voteMap[key] = {
        partName: partyName,
        symbol: partySymbol,
        totalVotes: votesCount,
        position: position
      };
    } else {
      voteMap[key].totalVotes += votesCount;
    }
  });

  const formattedResult = Object.values(voteMap);

  return SuccessHandler(formattedResult, 200, res, 'Party votes found successfully');
};

export default {
  signUp,
  login,
  forgetPassword,
  setPassword,
  getCredentials,
  updateProfile,
  registerUser,
  uploadAsset,
  resultDashboard,
  getDistrictVoters,
  getCurrentElection,
  getPartyVotes
};

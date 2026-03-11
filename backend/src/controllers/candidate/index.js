// Models
import User from '../../models/UserModel.js';
import Candidate from '../../models/CandidateModel.js';
import Election from '../../models/ElectionModel.js';
import ElectionAgent from '../../models/ElectionAgentModel.js';
import District from '../../models/DistrictModel.js';
import Party from '../../models/PartyModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { isExistingObjectId, validateRequiredFields } from '../../utils/helperFunctions.js';
import sendMail from '../../utils/sendMail/index.js';
import { saveFile, deleteFile } from '../../utils/storageHandler/index.js';
import { uploadFileHelper } from '../utils/helpers/api/upload.helper.js';
import env from '../../config/env.js';

const HOSTNAME = env('HOST_NAME');

const register = async (req, res) => {
  const { cnic, email, password, contactNumbers } = req.body;

  if (!cnic) return ErrorHandler('CNIC is required', 400, res);
  if (cnic.length !== 15) return ErrorHandler('CNIC must be 15 characters long', 400, res);

  const missingFields = validateRequiredFields(req.body, ['email', 'password', 'contactNumbers']);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  let user = await User.findOne({ cnicNumber: cnic });
  if (!user) return ErrorHandler('User not found', 404, res);
  if (user.role.includes('Candidate'))
    return ErrorHandler('User is already registered as a candidate', 400, res);

  user.email = email;
  user.password = password;
  user.contactNumbers = contactNumbers;
  if (!user.role.includes('Candidate')) {
    user.role.push('Candidate');
  }
  user = await user.save();
  user = user.toObject();
  delete user.password;
  delete user.role;
  delete user.canVote;
  if (!user) return ErrorHandler('Error updating user with candidate role', 500, res);
  return SuccessHandler(user, 201, res, 'Candidate registered successfully. Awaiting EC approval.');
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, ['email', 'password']);
  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 400, res);

  const user = await User.findOne({ email, role: 'Candidate' }).select('+password');
  if (!user) return ErrorHandler('Candidate not found!', 400, res);

  if (!user?.role?.includes('Candidate')) return ErrorHandler('You are not authorized to login!', 400, res);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return ErrorHandler('Invalid credentials', 400, res);

  const jwtToken = user.getJWTToken('candidate');
  return SuccessHandler(jwtToken, 200, res, `Logged in successfully!`);
};

const uploadAsset = async (req, res) => {
  const { fileDirName } = req.body;
  const uploadedDirNames = [
    'candidate/symbols',
    'candidate/nomination_forms',
    'candidate/tax_returns',
    'candidate/affidavits',
    'candidate/criminal_records',
    'candidate/party_letters'
  ];
  if (!fileDirName) return ErrorHandler('fileDirName is required.', 400, res);
  if (!uploadedDirNames.includes(fileDirName))
    return ErrorHandler(
      'Invalid fileDirName. Must be one of: ' + uploadedDirNames.join(', '),
      400,
      res
    );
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

const updateProfile = async (req, res) => {
  const userId = req.user?.userId;
  const { electionId, partyId, districtId, documents, position } = req.body;

  // Validate required fields
  const requiredFields = ['electionId', 'partyId', 'districtId', 'documents', 'position'];
  const validationError = validateRequiredFields(req.body, requiredFields);
  if (validationError) return ErrorHandler(validationError, 400, res);

  // Validate election
  const election = await Election.findById(electionId);
  if (!election) return ErrorHandler('Election not found', 404, res);

  if (['completed', 'suspended'].includes(election.status) || !election.approvedBy)
    return ErrorHandler(
      'Cannot register for this election because it completed, suspended or not approved by EC',
      400,
      res
    );

  const requiredDocs = [
    'nomination_form',
    'tax_return',
    'affidavit',
    'criminal_record',
    'party_letter'
  ];
  const missingDoc = requiredDocs.find((doc) => !documents?.[doc]);
  if (missingDoc) return ErrorHandler(`Missing required document: ${missingDoc}`, 400, res);

  const isCandidateExist = await Candidate.findOne({
    partyId,
    districtIds: districtId,
    position: { $ne: 'NA' }
  });

  if (isCandidateExist)
    return ErrorHandler('Candidate already exists for this district and party', 400, res);

  if (!['NA', 'PP', 'PS', 'PB', 'PK'].includes(position))
    return ErrorHandler('Invalid position.Only allowed positions are NA, PP, PS, PB, PK', 400, res);

  const party = await Party.findById(partyId);
  if (!party) return ErrorHandler('Party not found', 404, res);

  if (!party?.position.includes(position))
    return ErrorHandler('Given position is not allowed for this party', 400, res);

  // Check if candidate already exists
  const existingCandidate = await Candidate.findOne({ userId });
  if (existingCandidate && existingCandidate.status !== 'pending')
    return ErrorHandler('Candidate already registered', 400, res);
  let districtIdArr = [];
  if (position === 'NA') {
    districtIdArr = await District.find({}).select('_id');
    districtIdArr = districtIdArr.map((district) => district._id);
  }

  if (existingCandidate) {
    existingCandidate.electionId = electionId;
    existingCandidate.partyId = partyId;
    existingCandidate.districtIds = position === 'NA' ? districtIdArr : districtId;
    existingCandidate.documents = documents;
    existingCandidate.position = position;
    await existingCandidate.save();
    return SuccessHandler(null, 200, res, 'Candidate profile updated. Awaiting EC approval.');
  }

  // Create candidate profile
  const newCandidate = await Candidate.create({
    userId,
    electionId,
    partyId,
    districtIds: position === 'NA' ? districtIdArr : districtId,
    documents,
    position
  });

  if (!newCandidate) return ErrorHandler('Error creating candidate profile', 500, res);

  return SuccessHandler(null, 200, res, 'Candidate profile updated. Awaiting EC approval.');
};

const assignOrRemoveAgentRole = async (req, res) => {
  const { userId } = req.params;
  const candidateId = req.user._id;
  const { electionId } = req.body;

  const isElectionId = await isExistingObjectId(Election, electionId);
  if (!isElectionId) return ErrorHandler('Election not Found', 400, res);

  const election = await Election.findById(electionId);
  if (!election) return ErrorHandler('Election not Found', 400, res);

  if (['suspended', 'completed'].includes(election?.status))
    return ErrorHandler('Election is suspended or completed', 400, res);

  let user = await User.findById(userId);
  if (!user) return ErrorHandler('User not found', 404, res);

  const hasRole = user.role.includes('ElectionAgent');

  // Remove Agent Role
  if (hasRole) {
    user.role = user.role.filter((r) => r !== 'ElectionAgent');

    const result = await user.save();
    if (!result) return ErrorHandler('Failed to remove ElectionAgent role', 500, res);
    return SuccessHandler(user, 200, res, 'ElectionAgent role removed successfully');
  }

  // Add Agent Role
  if (user.role.length >= 2)
    return ErrorHandler('User cannot have more than 2 roles (Voter + another role)', 400, res);
  
  // Check if user is already in collection 
  if (!user.role.includes('ElectionAgent')) {
    const electionAgent = await ElectionAgent.findOne({ userId });

    if (!electionAgent) {
      // Add to ElectionAgent if the role is being added to User
      const response = await ElectionAgent.create({
        userId,
        electionId,
        assignedBy: candidateId
      });
      if (!response) return ErrorHandler('Election Agent not created', 400, res);
    }
  }
  // Add role to user
  user.role.push('ElectionAgent');
  user = await user.save();

  if (!user.role.includes('ElectionAgent'))
    return ErrorHandler(`Failed to assign ElectionAgent role to user`, 500, res);

  return SuccessHandler(user, 200, res, 'ElectionAgent role assigned successfully');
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

const getCredentials = async (req, res) => {
  const { _id, profilePic, firstName, lastName, email, contactNumbers, userType, approvedBy } =
    req.user;

  // const user = await Candidate.findById(id)
  //   .populate('userId', 'profilePic firstName lastName email contactNumbers')
  //   .select('_id electionId')
  //   .lean();

  // if (!user) return ErrorHandler('Candidate credentials not found', 403, res);
  const latestElection = await Election.findOne().sort({ createdAt: -1 });
  const electionId = latestElection?._id;

  return SuccessHandler(
    {
      id: _id,
      profile: profilePic,
      firstName,
      lastName,
      email,
      userType,
      electionId,
      approved: approvedBy ? true : false
    },
    200,
    res,
    `Candidate credentials retrieved!`
  );
};

const forgetPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('-password');

  if (!user) return ErrorHandler('Candidate email not found', 403, res);

  const url = user.generateResetPasswordLink();

  const response = await sendMail('Your Forget Link', email, { url }, 'forget');

  if (response?.status) return SuccessHandler(null, 200, res, `Candidate email retrieved!`);

  return ErrorHandler('Internal server error', 500, res);
};

const resetPassword = async (req, res) => {
  const { id, token } = req.params;
  const password = req.body.password;

  if (!id || !token) return ErrorHandler('Token and user id are required! ', 403, res);
  if (!password) return ErrorHandler('Password is required! ', 403, res);
  if (password?.length < 6) return ErrorHandler('Password length should be atleast six!', 403, res);

  const user = await User.findById(id);
  if (!user) return ErrorHandler('Candidate email not found', 403, res);

  const tokenVerified = user.verifyResetPasswordToken(token);
  if (!tokenVerified) return ErrorHandler('Verification token not verified!', 403, res);

  user.password = password;
  await user.save();

  return SuccessHandler(null, 200, res, `Candidate password updated!`);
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
  if (!user) return ErrorHandler('Candidate not found', 403, res);

  const checkPassword = await user.comparePassword(currentPassword);
  if (!checkPassword) return ErrorHandler('Wrong Current Password', 400, res);

  user.password = newPassword;
  user.save();

  return SuccessHandler(null, 200, res, `Password has updated!`);
};


export default {
  register,
  login,
  uploadAsset,
  updateProfile,
  assignOrRemoveAgentRole,
  generateRoleLink,
  getCredentials,
  forgetPassword,
  resetPassword,
  changePassword
  // getAlertMessage,
  // updateCredentials,
};

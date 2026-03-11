// Models
import User from '../../models/UserModel.js';
import PollingStation from '../../models/PollingStationModel.js';
import Candidate from '../../models/CandidateModel.js';
import District from '../../models/DistrictModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';
import { uploadFileHelper } from '../utils/helpers/api/upload.helper.js';
// import { voteOnBlockchain } from '../../utils/services/blockchain.service.js';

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

// const testVote = async (req, res) => {
//   try {
//     const candidate = req.body.candidate;
//     const contract = getContract();

//     // Cast a vote
//     const tx = await contract.vote(candidate);
//     await tx.wait(); // wait for transaction to be mined

//     // Read total votes
//     const totalVotes = await contract.getVotes(candidate);

//     return SuccessHandler(`Vote casted for ${candidate}`, 201, res, {
//       totalVotes: totalVotes.toString()
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Blockchain interaction failed' });
//   }
// };

const registerVoterDevice = async (req, res) => {
  const { cnicNumber, deviceId, cnicPicture } = req.body;

  const missingFields = validateRequiredFields(req.body, ['cnicNumber', 'deviceId', 'cnicPicture']);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  const user = await User.findOne({ cnicNumber }).select('-password');
  if (!user) return ErrorHandler('User not found', 404, res);
  if (user.voterVerification?.deviceId) return ErrorHandler('Device already registered', 400, res);
  user.voterVerification = {
    deviceId,
    cnicPicture
  };
  user.canVote = false; // Polling Officer will later verify and set this to true

  const response = await user.save();
  if (!response) return ErrorHandler('Failed to register voter', 500, res);
  return SuccessHandler(response, 200, res, 'Voter registered successfully');
};

const voterVoteCast = async (req, res) => {
  const { cnicNumber, deviceId, candidates } = req.body;

  // 1. Basic validation
  const missingFields = validateRequiredFields(req.body, ['cnicNumber', 'deviceId', 'candidates']);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  if (!Array.isArray(candidates) || candidates.length !== 2) {
    return ErrorHandler('Please provide exactly 2 candidates (NA & Provincial)', 400, res);
  }

  // 2. Fetch voter
  const user = await User.findOne({ cnicNumber }).populate('voterStationId', 'districtId').lean();

  if (!user) return ErrorHandler('Voter not found', 404, res);

  if (user?.voterStationId?.status !== 'active')
    return ErrorHandler('Voter polling station is not active', 400, res);

  if (user?.voterVerification?.deviceId !== deviceId) {
    return ErrorHandler('Device ID mismatch', 400, res);
  }

  if (!user.canVote) return ErrorHandler('Voter not eligible', 400, res);
  if (user?.voterVerification?.IsVoted) return ErrorHandler('Voter already voted', 400, res);

  // 3. Fetch candidates
  const voterCandidates = await Candidate.find({
    _id: { $in: candidates },
    districtIds: user.voterStationId.districtId
  }).select('_id position');

  if (voterCandidates?.length !== 2)
    return ErrorHandler('Candidate not found or not in your district', 404, res);

  // Optimized: Single-pass position validation
  const positions = voterCandidates.map((candidate) => candidate.position);
  const provincialPositions = ['PS', 'PB', 'PK', 'PP'];

  let naCount = 0;
  let provincialCount = 0;

  for (const position of positions) {
    if (position === 'NA') naCount++;
    else if (provincialPositions.includes(position)) provincialCount++;
  }

  if (naCount !== 1 || provincialCount !== 1) {
    return ErrorHandler(
      'Please provide exactly 2 candidates: One must be NA (National Assembly) and the other must be PS, PB, PK, or PP (Provincial Assembly)',
      400,
      res
    );
  }

  // 4. Call BLOCKCHAIN for each candidate

  // const hash = await voteOnBlockchain(candidates, cnicNumber);
  // if (!hash?.success) return ErrorHandler(hash?.message, 500, res);
  let hash = { data: "#3244242" };

  // 5. Update MongoDB (after blockchain success)
  const [userUpdate, candidateUpdate] = await Promise.all([
    User.updateOne(
      { cnicNumber },
      { $set: { 'voterVerification.IsVoted': true, voterHash: hash?.data } }
    ),
    Candidate.updateMany({ _id: { $in: candidates } }, { $addToSet: { voters: user._id } })
  ]);

  if (!userUpdate) return ErrorHandler('Failed to update voter status', 500, res);
  if (!candidateUpdate) return ErrorHandler('Failed to update candidates', 500, res);

  return SuccessHandler({ votedAt: new Date() }, 200, res, 'Vote cast successfully');
};

const voterCandidate = async (req, res) => {
  const { cnicNumber } = req.params;

  if (!cnicNumber) return ErrorHandler('Please provide cnicNumber.', 400, res);

  const user = await User.findOne({ cnicNumber }).select('-password');
  if (!user) return ErrorHandler('Voter not found', 404, res);

  if (!user.voterStationId) return ErrorHandler('Voter station not assigned', 400, res);

  const pollingStation = await PollingStation.findById(user.voterStationId).select('districtId');
  if (!pollingStation) return ErrorHandler('Polling station not found', 404, res);

  const district = await District.findById(pollingStation.districtId);
  if (!district) return ErrorHandler('District not found', 404, res);

  const pollingStationCandidates = await Candidate.find({ districtIds: district._id })
    .populate({
      path: 'userId',
      select: 'firstName lastName'
    })
    .populate({
      path: 'partyId',
      select: 'name symbol'
    })
    .select('userId position partyId')
    .lean();
  if (!pollingStationCandidates) return ErrorHandler('Candidates not found', 404, res);

  const pollingStationCandidatesFormatted = pollingStationCandidates.map((candidate) => {
    return {
      _id: candidate._id,
      userId: candidate.userId,
      position: candidate.position,
      party: candidate.partyId?.name,
      symbol: candidate.partyId?.symbol
    };
  });

  return SuccessHandler(
    pollingStationCandidatesFormatted,
    200,
    res,
    'Voter registered successfully'
  );
};

const cnicVerification = async (req, res) => {
  const { cnicNumber, deviceId } = req.body;
  const missingFields = validateRequiredFields(req.body, ['cnicNumber']);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  const user = await User.findOne({ cnicNumber }).select('-password -role');
  if (!user) return ErrorHandler('Voter not found', 404, res);

  if (!user?.voterVerification?.deviceId)
    return ErrorHandler('Device ID not register', 400, res, user);

  if (user?.voterVerification?.deviceId !== deviceId)
    return ErrorHandler('Device ID does not match', 400, res);
  if (!user.canVote)
    return ErrorHandler(
      'Voter is not eligible to vote.Wait for Polling Officer Approval',
      400,
      res,
      user
    );
  if (user.voterVerification.IsVoted)
    return ErrorHandler('Voter has already cast the vote', 400, res, user);

  return SuccessHandler(user, 200, res, 'Voter verify successfully');
};

export default {
  uploadAsset,
  // testVote,
  registerVoterDevice,
  voterVoteCast,
  voterCandidate,
  cnicVerification
  // login,
  // forgetPassword,
  // setPassword,
  // getCredentials,
  // updateProfile,
};

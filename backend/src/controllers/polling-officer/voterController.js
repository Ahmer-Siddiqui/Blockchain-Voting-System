// Models
import User from '../../models/UserModel.js';
import Election from '../../models/ElectionModel.js';
import Candidate from '../../models/CandidateModel.js';
import PollingStation from '../../models/PollingStationModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getVoters = async (req, res) => {
  const stationId = req.user?.stationId;

  if(!stationId) return ErrorHandler('Station Id is required', 403, res);

  const voters = await User.find({
    voterStationId: stationId
  })
    .populate('voterStationId', 'name location')
    .select('-role -createdAt -updatedAt -__v')
    .lean();

  if (!voters?.length) return ErrorHandler('Voters not found', 403, res);

  const updatedVoters = await Promise.all(
    voters.map(async (voter) => {
      let symbol = null;
      if (voter.role?.includes('Candidate')) {
        const candidate = await Candidate.findOne({ userId: voter._id }).populate(
          'partyId',
          'symbol'
        );
        symbol = candidate?.partyId?.symbol || null;
      }
      return {
        ...voter,
        symbol
      };
    })
  );

  return SuccessHandler(updatedVoters, 200, res, 'List of voters retrieved!');
};

const getSingleVoter = async (req, res) => {
  const stationId = req.user?.stationId;
  const id = req?.params?.id;

  if (!id) return ErrorHandler('Voter Id is required', 403, res);

  const voter = await User.findOne({
    voterStationId: stationId,
    _id: id
  }).select('-role -createdAt -updatedAt -__v');

  if (!voter) return ErrorHandler('Voters not found', 403, res);

  return SuccessHandler(voter, 200, res, 'Voter retrieved!');
};

const updateVoter = async (req, res) => {
  const { id } = req.params;
  const { voterStationId, canVote, electionId } = req.body;
  if (!id) return ErrorHandler('Voter ID is required', 400, res);

  const election = await Election.findById(electionId);
  if (!election) return ErrorHandler('Election not found', 404, res);

  if (election.status !== 'paused')
    return ErrorHandler('Cannot update voter unless election is paused', 400, res);

  const voter = await User.findById(id).select('-__v -updatedAt -createdAt -role');
  if (!voter) return ErrorHandler('Voter not found', 404, res);
  if (voterStationId) {
    const station = await PollingStation.findById(voterStationId);
    if (!station) return ErrorHandler('Polling station not found', 404, res);
    if (station.status !== 'inactive')
      return ErrorHandler('Assign voter only inactive polling station', 400, res);
    voter.voterStationId = voterStationId;
  }
  if (typeof canVote === 'boolean') voter.canVote = canVote; 
  else voter.canVote = false;

  const response = await voter.save();
  if (!response) return ErrorHandler('Failed to update voter', 500, res);

  return SuccessHandler(null, 200, res, 'Voter updated successfully');
};

export default {
  getVoters,
  getSingleVoter,
  updateVoter
};

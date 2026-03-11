// Models
import User from '../../models/UserModel.js';
import Election from '../../models/ElectionModel.js';
import PollingStation from '../../models/PollingStationModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getVoters = async (req, res) => {
  const voter = await User.find()
    .populate({
      path: 'voterStationId',
      select: 'name'
    })
    .select('-__v -updatedAt -createdAt -role');

  return SuccessHandler(voter, 200, res, 'Voter retrieved successfully');
};

const getVoterById = async (req, res) => {
  const { id } = req.params;

  const voter = await User.findById(id).select('_id firstName lastName canVote voterStationId');
  if (!voter) return ErrorHandler('Voter not found', 404, res);

  return SuccessHandler(voter, 200, res, 'Voter retrieved successfully');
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

  return SuccessHandler(voter, 200, res, 'Voter retrieved successfully');
};

const updateVoterBulk = async (req, res) => {
  const pollingStations = await PollingStation.find({ status: 'inactive' }).select('_id').lean();

  const voters = await User.find({ voterStationId: null }).select('_id').lean();

  if (!pollingStations.length || !voters.length) {
    return ErrorHandler('No data found', 404, res);
  }

  let stationNum = 0;

  const bulkOps = voters.map((voter) => {
    const station = pollingStations[stationNum];
    stationNum = stationNum === pollingStations.length - 1 ? 0 : stationNum + 1;

    return {
      updateOne: {
        filter: { _id: voter._id },
        update: { $set: { voterStationId: station._id } }
      }
    };
  });

  await User.bulkWrite(bulkOps);

  return SuccessHandler(null, 200, res, 'Voters updated successfully');
};

export default {
  getVoters,
  getVoterById,
  updateVoter,
  updateVoterBulk
};

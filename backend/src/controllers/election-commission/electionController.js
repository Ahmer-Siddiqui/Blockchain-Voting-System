import Candidate from '../../models/CandidateModel.js';
import ElectionAgent from '../../models/ElectionAgentModel.js';
import Election from '../../models/ElectionModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import PollingStation from '../../models/PollingStationModel.js';
import Complaint from '../../models/ComplaintModel.js';
import User from '../../models/UserModel.js';
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { isExistingObjectId } from '../../utils/helperFunctions.js';

const getElections = async (req, res) => {
  const elections = await Election.find()
    .populate('createdBy', 'name email')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    }).lean();

  if (elections.length === 0) return ErrorHandler('No elections found', 404, res);

  const updatedElection = elections?.map((election) => {
    return { ...election, approvedBy: election?.approvedBy?.userId };
  });

  return SuccessHandler(updatedElection, 200, res, 'Elections fetched successfully!');
};

const getElectionById = async (req, res) => {
  const id = req.params.id;
  if (!isExistingObjectId(Election, id)) return ErrorHandler('Invalid Election ID', 404, res);
  const election = await Election.findById(id)
    .populate('createdBy', 'name email')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    });

  if (!election) return ErrorHandler('Election not found', 404, res);

  return SuccessHandler(election, 200, res, 'Election fetched successfully!');
};

const updateElection = async (req, res) => {
  const id = req?.params?.id;
  const ecId = req.user._id;
  const status = req?.body?.status;
  const reinitialize = req?.body?.reinitialize == true;
  if (!isExistingObjectId(Election, id)) return ErrorHandler('Invalid Election ID', 404, res);

  const election = await Election.findByIdAndUpdate(
    id,
    { approvedBy: ecId, status },
    {
      new: true,
      runValidators: true
    }
  )
    .populate('createdBy', 'name email')
    .populate('approvedBy', 'name email');

  if (!election) return ErrorHandler('Election not found', 404, res);
  if (['paused', 'running'].includes(election.status)) {
    const users = await User.updateMany({ $set: { electionId: election._id } });
    if (users.modifiedCount == 0)
      return ErrorHandler('Failed to assign election to users', 500, res);
  }

  if (reinitialize) {
    // Update Voter Model (voterStationId, electionId, voterVerification, canVote = true, role = remove every role except [Voter, ElectionCommission])
    const users = await User.updateMany(
      { role: { $ne: ['Voter', 'ElectionCommission'] } },
      {
        $set: {
          voterStationId: null,
          electionId: null,
          voterVerification: {
            deviceId: null,
            cnicPicture: null,
            IsVoted: false
          },
          canVote: true,
          role: ['Voter']
        }
      }
    );
    if (!users?.acknowledged) return ErrorHandler('Failed to update users', 500, res);

     const ecUsers = await User.updateMany(
      { role: { $eq: ['Voter', 'ElectionCommission'] } },
      {
        $set: {
          voterStationId: null,
          electionId: null,
          voterVerification: {
            deviceId: null,
            cnicPicture: null,
            IsVoted: false
          },
          canVote: true,
          role: ['Voter','ElectionCommission']
        }
      }
    );
    if (!ecUsers?.acknowledged) return ErrorHandler('Failed to update users', 500, res);

    // Empty Candidate Model
    const candidates = await Candidate.deleteMany({});
    
    if (!candidates?.acknowledged) return ErrorHandler('Failed to delete candidates', 500, res);

    // Empty ElectionAgent Model
    const agents = await ElectionAgent.deleteMany({});
    if (!agents?.acknowledged) return ErrorHandler('Failed to delete agents', 500, res);

    // Empty PollingOfficer Model
    const officers = await PollingOfficer.deleteMany({});
    if (!officers?.acknowledged) return ErrorHandler('Failed to delete officers', 500, res);

    // Empty PollingStation Model
    const stations = await PollingStation.deleteMany({});
    if (!stations?.acknowledged) return ErrorHandler('Failed to delete stations', 500, res);

    // Empty Complaint Model
    const complaints = await Complaint.deleteMany({});
    if (!complaints?.acknowledged) return ErrorHandler('Failed to delete complaints', 500, res);
  }

  return SuccessHandler(election, 200, res, 'Election updated successfully!');
};

export default {
  getElections,
  getElectionById,
  updateElection
};

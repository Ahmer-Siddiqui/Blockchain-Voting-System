// Models
import ElectionAgent from '../../models/ElectionAgentModel.js';
import User from '../../models/UserModel.js';
import Candidate from '../../models/CandidateModel.js';
import PollingStation from '../../models/PollingStationModel.js';
import Election from '../../models/ElectionModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields, isExistingObjectId } from '../../utils/helperFunctions.js';

const getAgents = async (req, res) => {
  const candidateId = req.user._id;

  const agents = await ElectionAgent.find({ assignedBy: candidateId })
    .populate('userId', 'firstName lastName email cnicNumber')
    .populate('stationId', 'name location')
    .populate('electionId', 'title startDate')
    .populate({
      path: 'assignedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (!agents?.length === 0) return ErrorHandler('Election agents not found', 404, res);

  const agentFormat = agents.map((agent) => ({
    ...agent,
    assignedBy: agent.assignedBy?.userId
  }));

  return SuccessHandler(agentFormat, 200, res, 'Election agents retrieved successfully');
};

const getAgentById = async (req, res) => {
  const { id } = req.params;
  const candidateId = req.user._id;

  if (!id) return ErrorHandler('Agent ID is required.', 400, res);
  const isElectionAgent = await isExistingObjectId(ElectionAgent, id);
  if (!isElectionAgent) return ErrorHandler('Invalid ElectionAgent Id', 400, res);

  const agent = await ElectionAgent.findOne({ _id: id, assignedBy: candidateId })
    .populate('userId', 'firstName lastName email cnicNumber')
    .populate('stationId', 'name location')
    .populate('electionId', 'title startDate')
    .populate({
      path: 'assignedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (!agent) return ErrorHandler('Election agent not found', 404, res);

  return SuccessHandler(
    {
      ...agent,
      assignedBy: agent.assignedBy?.userId
    },
    200,
    res,
    'Election agent retrieved successfully'
  );
};

const updateAgent = async (req, res) => {
  const { id } = req.params;
  const candidateId = req.user._id;
  const districtIds = req.user?.districtIds;
  const { stationId, electionId, status } = req.body;

  if (!id) return ErrorHandler('Agent ID is required.', 400, res);
  // Validate agent
  const isElectionAgent = await isExistingObjectId(ElectionAgent, id);
  if (!isElectionAgent) return ErrorHandler('Invalid ElectionAgent Id', 400, res);

  const agent = await ElectionAgent.findOne({ _id: id, assignedBy: candidateId });
  if (!agent) return ErrorHandler('Election agent not found or not assigned by you.', 404, res);

  // --- Update allowed fields ---
  if (electionId) {
    const election = await Election.findById(electionId);
    if (!election) return ErrorHandler('Election not found.', 404, res);

    if (['completed', 'suspended', 'running'].includes(election.status) || !election.approvedBy) {
      return ErrorHandler(
        'You cannot assign or update agents in a completed, suspended, running or unapproved election.',
        403,
        res
      );
    }
    agent.electionId = electionId;
  }

  if (status) agent.status = status;

  if (stationId) {
    const station = await PollingStation.findOne({
      _id: stationId,
      electionId: agent.electionId
    }).lean();
    if (!station) return ErrorHandler('Polling station not found for this election.', 404, res);

    if (station.status !== 'inactive')
      return ErrorHandler('Agents can only be assigned to inactive polling stations.', 403, res);

    const userDistrictIds = districtIds?.map((id) => id.toString());

    if (!userDistrictIds?.includes(station.districtId.toString())) {
      return ErrorHandler(
        'You are not authorized to assign an agent to this polling station.',
        403,
        res
      );
    }

    const hasAgent = await ElectionAgent.findOne({ stationId, _id: { $ne: id }, assignedBy: candidateId });
    if (hasAgent) return ErrorHandler('This station already has an assigned agent.', 409, res);

    agent.stationId = stationId;
  }

  agent.assignedBy = candidateId;
  const updated = await agent.save();
  if (!updated) return ErrorHandler('Failed to update election agent.', 500, res);

  return SuccessHandler(updated, 200, res, 'Election agent updated successfully.');
};

const deleteAgent = async (req, res) => {
  const { id } = req.params;
  const candidateId = req.user._id;

  const agent = await ElectionAgent.findOne({ _id: id, assignedBy: candidateId });
  if (!agent) return ErrorHandler('Election agent not found or not owned by candidate', 404, res);

  if (agent.status === 'active')
    return ErrorHandler('Cannot delete an active election agent.', 403, res);

  const user = await User.findById(agent.userId);
  if (!user) return ErrorHandler('Associated user not found.', 404, res);

  const electionAgent = await agent.deleteOne();
  if (!electionAgent) return ErrorHandler('Failed to delete election agent.', 500, res);
  // Remove 'ElectionAgent' role from user
  user.role = user.role.filter((role) => role !== 'ElectionAgent');
  const response = await user.save();
  if (!response) return ErrorHandler('Failed to update user role.', 500, res);

  return SuccessHandler(null, 200, res, 'Election agent deleted successfully');
};

export default {
  getAgents,
  getAgentById,
  updateAgent,
  deleteAgent
};

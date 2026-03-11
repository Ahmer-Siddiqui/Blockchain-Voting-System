// Models
import ElectionAgent from '../../models/ElectionAgentModel.js';
import User from '../../models/UserModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

/**
 * READ all agents for a candidate
 */
const getAgents = async (req, res) => {
  const agents = await ElectionAgent.find()
    .populate('userId', 'firstName lastName email cnicNumber')
    .populate('stationId', 'name address')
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

  if (agents?.length == 0) return ErrorHandler('Election agents not found', 404, res);

  const agentFormat = agents.map((agent) => ({
    ...agent,
    assignedBy: agent.assignedBy?.userId
  }));

  return SuccessHandler(agentFormat, 200, res, 'Election agents retrieved successfully');
};

/**
 * READ a single agent
 */
const getAgentById = async (req, res) => {
  const { id } = req.params;

  const agent = await ElectionAgent.findById(id)
    .populate('userId', 'firstName lastName email cnicNumber')
    .populate('stationId', 'name address')
    .populate('electionId', 'title startDate');

  if (!agent) return ErrorHandler('Election agent not found', 404, res);

  return SuccessHandler(agent, 200, res, 'Election agent retrieved successfully');
};


export default {
  getAgents,
  getAgentById
};

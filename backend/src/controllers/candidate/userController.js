import ElectionAgent from '../../models/ElectionAgentModel.js';
import User from '../../models/UserModel.js';
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getUsers = async (req, res) => {
  const { role } = req.query;
  const userId = req.user.userId;

  if (!role) {
    const users = await User.find({
      role: { $nin: ['ElectionCommission', 'Candidate', 'PollingOfficer', 'Founder'] }
    })
      .populate('voterStationId', 'name address')
      .select('-voterVerification');

    if (!users || users.length === 0) return ErrorHandler('No users found', 404, res);

    const agents = await ElectionAgent.find().populate({
      path: 'assignedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    }).lean();

    const filteredAgents = agents.filter(agent => agent.assignedBy.userId._id.toString() === userId.toString());

    const updatesUsers = users.filter(user => !user.role.includes('ElectionAgent'));
    
    users.forEach(user => {
      const agent = filteredAgents.find(agent => agent.userId.toString() === user._id.toString());
      if (agent && user.role.includes('ElectionAgent')) {
        updatesUsers.unshift(user);
      }
    });

    return SuccessHandler(updatesUsers, 200, res, 'Users fetched successfully!');
  }

  const roleWise = {
    PollingOfficer: 'PollingOfficer',
    Voter: 'Voter',
    Candidate: 'Candidate',
    ElectionAgent: 'ElectionAgent'
  };

  if (!roleWise[role]) return ErrorHandler('Invalid role', 400, res);

  let query = {
    role: roleWise[role]
  };

  const users = await User.find(query).select('firstName lastName');

  if (!users || users.length === 0) return ErrorHandler('No users found', 404, res);

  const updatedDetails = users.map((user) => {
    return {
      label: `${user?.firstName || '-'} ${user?.lastName || '-'}`,
      value: user._id
    };
  });

  return SuccessHandler(updatedDetails, 200, res, `${role}'s fetched successfully!`);
};
export default {
  getUsers
};

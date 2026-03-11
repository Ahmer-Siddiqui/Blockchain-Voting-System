// // Models
import ElectionCommission from '../../models/ElectionCommissionModel.js';
import User from '../../models/UserModel.js';
// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { isExistingObjectId } from '../../utils/helperFunctions.js';

const create = async (req, res) => {
  const adminId = req.user._id;
  const { userId } = req.body;
  const userExists = await isExistingObjectId(User, userId);
  if (!userExists) return ErrorHandler('User not found', 404, res);

  const user = await User.findById(userId);
  if (user.role === 'ElectionCommission')
    return ErrorHandler('User already has Election Commission role', 400, res);

  const response = await ElectionCommission.create({
    userId,
    createdBy: adminId
  });
  if (!response) return ErrorHandler('Election-Commission not created', 400, res);

  user.role.push('ElectionCommission');
  await user.save();

  const userRole = user.role.includes('ElectionCommission');
  if (!userRole) return ErrorHandler('User role not updated', 400, res);

  return SuccessHandler(null, 201, res, 'Election-Commission created successfully');
};

const getAll = async (req, res) => {
  const electionCommissions = await ElectionCommission.find()
    .populate({
      path: 'userId',
      select: '-password -createdAt -updatedAt -__v -role -voterStationId -canVote'
    })
    .select('-createdAt -updatedAt -__v');
  if (!electionCommissions || electionCommissions.length === 0)
    return ErrorHandler('No Election Commission records found', 404, res);

  return SuccessHandler(
    electionCommissions,
    200,
    res,
    'Election Commission retrieved successfully'
  );
};

const getSingle = async (req, res) => {
  const { id } = req.params;
  if (!id) return ErrorHandler('Election Commission id is required', 400, res);
  const getElectionCommission = await ElectionCommission.findById(id)
    .populate({
      path: 'userId',
      select: '-password -createdAt -updatedAt -__v -role -voterStationId -canVote'
    })
    .select('-createdAt -updatedAt -__v');
  if (!getElectionCommission) {
    return ErrorHandler('Election Commission not found', 404, res);
  }
  return SuccessHandler(getElectionCommission, 200, res, `Election Commission Retrieved!`);
};

const deleteSingle = async (req, res) => {
  const { id } = req.params;
  const deletedElectionCommission = await ElectionCommission.findByIdAndDelete(id);
  if (!deletedElectionCommission) {
    return ErrorHandler('Election Commission not found', 404, res);
  }
  const user = await User.findByIdAndUpdate(deletedElectionCommission.userId, {
    $pull: { role: 'ElectionCommission' }
  });
  if (!user) return ErrorHandler('Associated user not found', 404, res);

  return SuccessHandler(null, 200, res, `Election Commission deleted!`);
};

export default {
  create,
  getAll,
  getSingle,
  deleteSingle
};

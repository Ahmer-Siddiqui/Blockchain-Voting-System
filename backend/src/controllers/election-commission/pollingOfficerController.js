// // Models
import PollingStation from '../../models/PollingStationModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';

// ✅ Read - Get All Polling Officers (with filters)
const getPollingOfficer = async (req, res) => {
  const { status, electionId, stationId } = req.query;
  const query = {};
  if (status) query.status = status;
  if (electionId) query.electionId = electionId;
  if (stationId) query.stationId = stationId;

  const pollingOfficers = await PollingOfficer.find(query)
    .populate('userId', 'firstName lastName cnicNumber contactNumbers email')
    .populate('stationId', 'name')
    .populate('electionId', 'title')
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    }).lean();

  if (pollingOfficers.length === 0) {
    return ErrorHandler('Polling officers not found', 404, res);
  }
  const formattedData = pollingOfficers.map((officer) => ({
    ...officer,
    createdBy: officer.createdBy?.userId
  }));

  return SuccessHandler(formattedData, 200, res, `Polling officers retrieved!`);
};

const getSinglePollingOfficer = async (req, res) => {
  const { id } = req.params;

  if (!id) return ErrorHandler('Polling officer ID is required', 400, res);

  let pollingOfficer = await PollingOfficer.findById(id).select("status stationId userId electionId");
  if (!pollingOfficer) {
    return ErrorHandler('Polling officer not found', 404, res);
  }
  return SuccessHandler(pollingOfficer, 200, res, `Polling officer retrieved!`);
};

const updatePollingOfficer = async (req, res) => {
  const { id } = req.params;
  const { status, stationId } = req.body;

  if (!id) return ErrorHandler('Polling officer ID is required', 400, res);

  let pollingOfficer = await PollingOfficer.findById(id);
  if (!pollingOfficer) return ErrorHandler('Polling officer not found', 404, res);

  if (stationId) {
    const station = await PollingStation.findById(stationId);
    if (!station) return ErrorHandler('Polling station not found', 404, res);
    if (station?.status === 'active')
      return ErrorHandler('Cannot assign polling officers to an active polling station', 400, res);
    
    const checkStationIsAssignedAlready = await PollingOfficer.findOne({ stationId, _id: { $ne: id } });
    
    if (checkStationIsAssignedAlready)
      return ErrorHandler('Polling station already assigned to another polling officer', 400, res);
    
    pollingOfficer.stationId = stationId;
  }

  if (status) pollingOfficer.status = status;

  const response = await pollingOfficer.save();
  if (!response) return ErrorHandler('Failed to update polling officer', 400, res);

  return SuccessHandler(pollingOfficer, 200, res, 'Polling officer updated successfully!');
};

const deletePollingOfficer = async (req, res) => {
  const { id } = req.params;
  if (!id) return ErrorHandler('Polling officer ID is required', 400, res);

  const pollingOfficer = await PollingOfficer.findById(id);
  if (!pollingOfficer) return ErrorHandler('Polling officer not found', 404, res);

  if (pollingOfficer.stationId && pollingOfficer.status == "active")
    return ErrorHandler('Assigned to a polling station, inactive first to delete', 400, res);

  const user = await User.findById(pollingOfficer.userId);
  if (user) {
    user.role = user.role.filter((role) => role !== 'PollingOfficer');
    const response = await user.save();
    if (!response) return ErrorHandler('Failed to update user roles', 400, res);
  }

  const response = await pollingOfficer.deleteOne();
  if (!response) return ErrorHandler('Failed to delete polling officer', 400, res);

  return SuccessHandler(null, 200, res, 'Polling officer deleted successfully!');
};

export default {
  getPollingOfficer,
  getSinglePollingOfficer,
  updatePollingOfficer,
  deletePollingOfficer
};

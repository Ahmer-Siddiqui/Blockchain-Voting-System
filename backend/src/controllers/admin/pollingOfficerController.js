// // Models
import PollingStation from '../../models/PollingStationModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

// ✅ Read - Get All Polling Officers (with filters)
const getPollingOfficer = async (req, res) => {
  try {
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
  } catch (error) {
    return ErrorHandler(error.message, 500, res);
  }
};

const getSinglePollingOfficer = async (req, res) => {
  const { id } = req.params;
  let pollingOfficer = await PollingOfficer.findById(id).populate(
    'userId',
    '-__v -createdAt -updatedAt -password -role -canVote'
  );
  if (!pollingOfficer) {
    return ErrorHandler('Polling officer not found', 404, res);
  }
  return SuccessHandler(pollingOfficer, 200, res, `Polling officer retrieved!`);
};

export default {
  getPollingOfficer,
  getSinglePollingOfficer
};

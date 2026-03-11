// Models
import PollingStation from '../../models/PollingStationModel.js';
import ElectionAgent from '../../models/ElectionAgentModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getPollingStation = async (req, res) => {
  const userId = req.user?._id;

  const agent = await ElectionAgent.findById({ _id: userId });
  if (!agent) return ErrorHandler('Election agent not found', 404, res);
  if (!agent?.stationId) return ErrorHandler('No station assigned to this agent', 404, res);

  const pollingStation = await PollingStation.findById(agent?.stationId)
    .populate('districtId', 'name city')
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName email'
      }
    })
    .select('-__v -createdAt -updatedAt')
    .lean();

  if (!pollingStation) return ErrorHandler('Polling station not found!', 404, res);

  return SuccessHandler(
    { ...pollingStation, createdBy: pollingStation?.createdBy?.userId },
    200,
    res,
    'Polling station details fetched successfully!'
  );
};

export default {
  getPollingStation
};

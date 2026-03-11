// // Models
import PollingStation from '../../models/PollingStationModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getPollingStation = async (req, res) => {
  const pollingStations = await PollingStation.find()
    .populate({
      path: 'electionId',
      select: 'title'
    })
    .populate({
      path: 'districtId',
      select: 'name city'
    })
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (pollingStations?.length === 0) return ErrorHandler('Polling station not found', 404, res);

  const enhancedPollingStations = pollingStations.map((station) => {
    return {
      ...station,
      address: {
        area: station?.address?.area,
        location: station?.address?.location,
        district: station?.districtId?.name,
        city: station?.districtId?.city
      },
      createdBy: station.createdBy?.userId,
    };
  });

  return SuccessHandler(
    enhancedPollingStations,
    200,
    res,
    'Polling stations fetched successfully!'
  );
};

const getSinglePollingStation = async (req, res) => {
  const { id } = req.params;

  if (!id) return ErrorHandler('Polling station ID is required', 400, res);

  const pollingStation = await PollingStation.findById(id)
    .populate({
      path: 'electionId',
      select: 'title'
    })
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (!pollingStation) return ErrorHandler('Polling station not found', 404, res);

  const enhancedPollingStation = {
    ...pollingStation,
    createdBy: pollingStation.createdBy?.userId,
    candidates: pollingStation.candidates?.length
  };

  return SuccessHandler(enhancedPollingStation, 200, res, 'Polling station fetched successfully!');
};

export default {
  getPollingStation,
  getSinglePollingStation
};

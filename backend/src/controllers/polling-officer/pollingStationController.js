// // Models
import PollingStation from '../../models/PollingStationModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getPollingStation = async (req, res) => {
  const { stationId } = req.user;
  const pollingStations = await PollingStation.findById(stationId)
    .populate({
      path: 'electionId',
      select: 'title startDate endDate'
    })
    .populate({
      path: 'createdBy',
      select: 'firstName lastName email'
    });
  if (!pollingStations) return ErrorHandler('Polling station not found!', 404, res);

  return SuccessHandler(pollingStations, 200, res, 'Polling stations fetched successfully!');
};

const getPollingStationNames = async (req, res) => {

  const stations = await PollingStation.find().select('name').lean();

  if (!stations || stations.length === 0) return ErrorHandler('No stations found', 404, res);

  const updatedDetails = stations.map(station => {
    return {
      label: `${station?.name || "-"}`,
      value: station._id,
    }
  });

  return SuccessHandler(updatedDetails, 200, res, 'Stations fetched successfully!');
};

export default {
  getPollingStation,
  getPollingStationNames
};

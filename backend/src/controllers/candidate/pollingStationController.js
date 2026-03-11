// // Models
import PollingStation from '../../models/PollingStationModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';


const getPollingStationNames = async (req, res) => {
  const stations = await PollingStation.find().select('name').lean();

  if (!stations || stations.length === 0) return ErrorHandler('No stations found', 404, res);

  const updatedDetails = stations.map((station) => {
    return {
      label: `${station?.name || '-'}`,
      value: station._id
    };
  });

  return SuccessHandler(updatedDetails, 200, res, 'Stations fetched successfully!');
};

export default { getPollingStationNames };

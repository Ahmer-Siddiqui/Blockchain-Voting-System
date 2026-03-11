import District from '../../models/DistrictModel.js';
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

// Get District Names
const getDistrictNames = async (req, res) => {

  const districts = await District.find().select('name').lean();

  if (!districts || districts.length === 0) return ErrorHandler('No districts found', 404, res);

  const updatedDetails = districts.map(district => {
    return {
      label: `${district?.name || "-"}`,
      value: district._id,
    }
  });

  return SuccessHandler(updatedDetails, 200, res, 'Stations fetched successfully!');
};
export default {
  getDistrictNames
};

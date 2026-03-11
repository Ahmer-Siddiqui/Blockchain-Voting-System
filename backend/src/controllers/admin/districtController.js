// Models
import District from '../../models/DistrictModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getDistricts = async (req, res) => {
  const districts = await District.find()
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (districts?.length === 0) return ErrorHandler('No districts found', 404, res);
  const updatedDistricts = districts.map((district) => ({
    ...district,
    createdBy: district.createdBy?.userId
  }));

  return SuccessHandler(updatedDistricts, 200, res, 'Districts retrieved successfully');
};

const getDistrictById = async (req, res) => {
  const { id } = req.params;

  if (!id) return ErrorHandler('District ID is required', 400, res);

  const district = await District.findById(id)
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (!district) return ErrorHandler('District not found', 404, res);

  return SuccessHandler(
    { ...district, createdBy: district.createdBy?.userId },
    200,
    res,
    'District retrieved successfully'
  );
};

export default {
  getDistricts,
  getDistrictById
};

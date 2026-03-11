// Models
import District from '../../models/DistrictModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

// Constant
import districtInitials from '../../constant/initials/district.js';

// Create District
const createDistrict = async (req, res) => {
  const { name, city } = req.body;
  const createdBy = req.user?._id;

  if (!name || !city) return ErrorHandler('Name and city are required', 400, res);

  const district = await District.create({
    name,
    city,
    createdBy
  });

  return SuccessHandler(district, 201, res, 'District created successfully');
};

// Create District Bulk
const createDistrictBulk = async (req, res) => {
  const createdBy = req.user?._id;

  if(districtInitials?.length === 0) return ErrorHandler('District initials are required', 400, res);

  const updatedDistrictInitials = districtInitials.map((district) => ({
    ...district,
    createdBy
  }));

  const district = await District.insertMany(updatedDistrictInitials);

  return SuccessHandler(district, 201, res, 'District created successfully');
};

// Get All Districts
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

// Get District by ID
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

  return SuccessHandler({ ...district, createdBy: district.createdBy?.userId }, 200, res, 'District retrieved successfully');
};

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

// Update District
const updateDistrict = async (req, res) => {
  const { id } = req.params;
  const { name, city } = req.body;

  if (!id) return ErrorHandler('District ID is required', 400, res);

  if (!name && !city)
    return ErrorHandler('At least one field (name or city) is required to update', 400, res);

  const updateData = {};
  if (name) updateData.name = name;
  if (city) updateData.city = city;

  const district = await District.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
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

  if (!district) return ErrorHandler('District not found', 404, res);

  return SuccessHandler(district, 200, res, 'District updated successfully');
};

// Delete District
const deleteDistrict = async (req, res) => {
  const { id } = req.params;

  if (!id) return ErrorHandler('District ID is required', 400, res);

  const district = await District.findByIdAndDelete(id);

  if (!district) return ErrorHandler('District not found', 404, res);

  return SuccessHandler(district, 200, res, 'District deleted successfully');
};

export default {
  createDistrict,
  getDistricts,
  getDistrictById,
  getDistrictNames,
  updateDistrict,
  deleteDistrict,
  createDistrictBulk
};

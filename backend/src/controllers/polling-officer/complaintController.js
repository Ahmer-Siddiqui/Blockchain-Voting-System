// Models
import Complaint from '../../models/ComplaintModel.js';
import Election from '../../models/ElectionModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';

const createComplaint = async (req, res) => {
  const { complaintTitle, description, againstType, againstName, electionId, category } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, [
    'complaintTitle',
    'description',
    'electionId',
    'category'
  ]);
  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 400, res);

  const electionExists = await Election.findById(electionId);
  if (!electionExists) return ErrorHandler('Election not found', 404, res);

  // Create complaint
  const complaint = await Complaint.create({
    complaintTitle,
    description,
    electionId,
    category,
    againstType: againstType || 'Other',
    againstName: againstName || null,
    filedBy: req?.user?._id || null,
    filedByRole: req?.user?.role?.find((role) => role !== 'Voter') || null
  });

  return SuccessHandler(complaint, 201, res, 'Complaint filed successfully');
};

const getComplaints = async (req, res) => {
  const id = req.user?._id;

  const complaints = await Complaint.find({ filedBy: id })
    .populate({
      path: 'filedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName email'
      }
    })
    .populate('electionId', 'title startDate endDate status')
    .sort({ createdAt: -1 });

  if (!complaints.length) return ErrorHandler('No complaints found', 404, res);

  return SuccessHandler(complaints, 200, res, 'Complaints retrieved successfully');
};

const getComplaintById = async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id;

  const complaint = await Complaint.findOne({ filedBy: userId, _id: id })
    .populate({
      path: 'filedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName email'
      }
    })
    .populate('electionId', 'title startDate endDate status');

  if (!complaint) return ErrorHandler('Complaint not found', 404, res);

  return SuccessHandler(complaint, 200, res, 'Complaint retrieved successfully');
};

const updateComplaintStatus = async (req, res) => {
  const { id } = req.params;
  const { complaintTitle, description, category } = req.body;

  const updatedFields = {};
  if (complaintTitle) updatedFields.complaintTitle = complaintTitle;
  if (description) updatedFields.description = description;
  if (category) updatedFields.category = category;

  const check = await Complaint.findById(id);
  if (!check) return ErrorHandler('Complaint not found', 404, res);
  if (check.status !== 'pending')
    return ErrorHandler('Only pending complaints can be updated', 400, res);

  const complaint = await Complaint.findOneAndUpdate(
    { _id: id, filedBy: req.user?._id },
    {
      $set: updatedFields
    },
    { runValidators: true, new: true }
  );

  if (!complaint) return ErrorHandler('Complaint not found', 404, res);

  return SuccessHandler(complaint, 200, res, 'Complaint status updated successfully');
};

const deleteComplaint = async (req, res) => {
  const { id } = req.params;
  const userId = req.user?._id;

  const complaint = await Complaint.findOne({ _id: id, filedBy: userId });

  if (!complaint) return ErrorHandler('Complaint not found', 404, res);

  if (complaint.status !== 'pending')
    return ErrorHandler('Only pending complaints can be deleted', 400, res);

  const response = await complaint.deleteOne();
  if (!response) return ErrorHandler('Failed to delete complaint', 500, res);

  return SuccessHandler(null, 200, res, 'Complaint deleted successfully');
};

export default {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint
};

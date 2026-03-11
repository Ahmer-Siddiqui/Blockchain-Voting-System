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
    filedByRole: req?.user?.role?.find((role) => role !== 'Voter') || "User"
  });

  return SuccessHandler(complaint, 201, res, 'Complaint filed successfully');
};

export default {
  createComplaint
};

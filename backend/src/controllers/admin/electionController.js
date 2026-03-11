import Election from '../../models/ElectionModel.js';
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields, isExistingObjectId } from '../../utils/helperFunctions.js';

const createElection = async (req, res) => {
  const { title, description, startDate, endDate } = req.body;

  const missingFields = validateRequiredFields(req.body, [
    'title',
    'description',
    'startDate',
    'endDate'
  ]);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  if (new Date(startDate) > new Date(endDate))
    return ErrorHandler('Start date must be before end date', 400, res);

  // Check if any existing election is in 'paused' or 'running' state
  const activeElection = await Election.findOne({
    status: { $in: ['paused', 'running'] }
  });

  if (activeElection) {
    return ErrorHandler(
      'You cannot create a new election until all previous elections are completed',
      400,
      res
    );
  }

  // Create election (status will default to 'paused')
  const election = await Election.create({
    title,
    description,
    startDate,
    endDate,
    createdBy: req.user._id
  });

  if (!election) return ErrorHandler('Failed to create election', 500, res);

  return SuccessHandler(election, 201, res, `Election created successfully!`);
};

const getElections = async (req, res) => {
  const elections = await Election.find()
    .populate('createdBy', 'name email')
    .populate({
      path: 'approvedBy',
      select: 'name email', // fields from User
      populate: {
        path: 'userId', // field inside User model
        select: 'firstName lastName' // fields from Organization model
      }
    })
    .lean();

  if (elections.length === 0) return ErrorHandler('No elections found', 404, res);

  const updatedElections = elections?.map((election) => {
    return { ...election, approvedBy: election?.approvedBy?.userId };
  });

  return SuccessHandler(updatedElections, 200, res, 'Elections fetched successfully!');
};

const getElectionById = async (req, res) => {
  const id = req.params.id;
  if (!isExistingObjectId(Election, id)) return ErrorHandler('Invalid Election ID', 404, res);
  const election = await Election.findById(id)
    .populate('createdBy', 'name email')
    .populate('approvedBy', 'name email');

  if (!election) return ErrorHandler('Election not found', 404, res);

  return SuccessHandler(election, 200, res, 'Election fetched successfully!');
};

const updateElection = async (req, res) => {
  const id = req.params.id;
  const { startDate, endDate, status } = req.body;

  if (!isExistingObjectId(Election, id)) return ErrorHandler('Invalid Election ID', 404, res);

  const election = await Election.findById(id);
  if (!election) return ErrorHandler('Election not found', 404, res);

  // Block any changes if status is "suspended"
  if (election.status === 'suspended') {
    return ErrorHandler('Cannot update a suspended election', 403, res);
  }

  // If trying to update the status
  if (status && status !== election.status) {
    // Allow status change only if approved
    if (!election.approvedBy) {
      return ErrorHandler('Election must be approved before changing status', 403, res);
    }

    // Only allow transition to 'completed' from 'running'
    if (status === 'completed' && election.status !== 'running') {
      return ErrorHandler('Election can only be marked as completed from running status', 400, res);
    }

    election.status = status;
  }

  // Update startDate and endDate if both are provided
  if ((startDate && !endDate) || (!startDate && endDate)) {
    return ErrorHandler('Both startDate and endDate must be provided together', 400, res);
  }

  if (startDate && endDate) {
    if (new Date(startDate) >= new Date(endDate)) {
      return ErrorHandler('Start date must be before end date', 400, res);
    }

    election.startDate = startDate;
    election.endDate = endDate;
  }

  // Update other fields if present
  if (req.body.title) election.title = req.body.title;
  if (req.body.description) election.description = req.body.description;

  const updatedElection = await election.save();

  return SuccessHandler(updatedElection, 200, res, 'Election updated successfully!');
};

const deleteElection = async (req, res) => {
  const id = req.params.id;
  if (!isExistingObjectId(Election, id)) return ErrorHandler('Invalid Election ID', 404, res);

  const election = await Election.findByIdAndDelete(id);
  if (!election) return ErrorHandler('Election not found', 404, res);

  return SuccessHandler(null, 200, res, 'Election deleted successfully!');
};

export default {
  createElection,
  getElections,
  getElectionById,
  updateElection,
  deleteElection
};

// Models
import Candidate from '../../models/CandidateModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getCandidates = async (req, res) => {
  const candidates = await Candidate.find()
    .populate('userId', 'firstName lastName email contactNumbers cnicNumber')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .populate('partyId', 'name')
    .select('-electionId -voters -documents -createdAt -updatedAt -__v')
    .lean();

  if (candidates.length === 0) return ErrorHandler('No candidates found', 404, res);
  const updatedCandidates = candidates?.map((candidate) => {
    const { partyId, approvedBy, ...rest } = candidate;

    return {
      ...rest,
      approvedBy: approvedBy?._id, // or approvedBy.userId if that's correct in your schema
      party: partyId?.name
    };
  });

  return SuccessHandler(updatedCandidates, 200, res, 'Candidates fetched successfully!');
};

const getCandidateById = async (req, res) => {
  const { id } = req.params;

  const candidate = await Candidate.findById(id)
    .populate('userId', 'firstName lastName email contactNumbers cnicNumber')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId', // field inside User model
        select: 'firstName lastName' // fields from Organization model
      }
    })
    .populate('partyId', 'name')
    .select('-electionId -voters -createdAt -updatedAt -__v')
    .lean();

  if (!candidate) return ErrorHandler('Candidate not found', 404, res);

  const updatedCandidate = {
    ...candidate,
    approvedBy: candidate.approvedBy?._id, // or candidate.approvedBy.userId if that's correct in your schema
    party: candidate.partyId?.name
  };

  return SuccessHandler(updatedCandidate, 200, res, 'Candidate fetched successfully!');
};

export default {
  getCandidates,
  getCandidateById
};

// Models
import Candidate from '../../models/CandidateModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find()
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
  } catch (error) {
    return ErrorHandler(error.message, 400, res);
  }
};

const updateCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;
    const ecUserId = req.user?._id; // assuming EC user is authenticated

    if (!status) {
      return ErrorHandler('Status is required', 400, res);
    }

    // 1. Find candidate
    let candidate = await Candidate.findById(id);
    if (!candidate) return ErrorHandler('Candidate not found', 404, res);

    // 2. Only pending candidates can be updated
    if (candidate.status !== 'pending') {
      return ErrorHandler(
        `Candidate is already ${candidate.status} and cannot be updated`,
        400,
        res
      );
    }

    // 3. Handle approval
    if (status === 'approved') {
      candidate.status = 'approved';
    }

    // 4. Handle rejection
    else if (status === 'rejected') {
      if (!rejectionReason) return ErrorHandler('Rejection reason is required', 400, res);

      candidate.status = 'rejected';
      candidate.rejectionReason = rejectionReason;
    }

    // 5. Invalid status
    else {
      return ErrorHandler('Invalid status. Must be "approved" or "rejected".', 400, res);
    }

    // 6. Save changes
    candidate.approvedBy = ecUserId; // must store who approved
    candidate = await candidate.save();
    if (!candidate) return ErrorHandler('Failed to update candidate', 500, res);

    return SuccessHandler(null, 200, res, 'Candidate updated successfully!');
  } catch (error) {
    return ErrorHandler(error.message, 400, res);
  }
};

export default {
  getCandidates,
  updateCandidate
};

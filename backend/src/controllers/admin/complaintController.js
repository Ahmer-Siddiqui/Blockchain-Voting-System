// Models
import Complaint from '../../models/ComplaintModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

// Get all complaints for Admin
const getComplaints = async (req, res) => {
    const complaints = await Complaint.find()
        .populate({
            path: 'filedBy',
            select: 'userId',
            populate: {
                path: 'userId',
                select: 'firstName lastName email'
            }
        })
        .sort({ createdAt: -1 });

    if (!complaints.length) return ErrorHandler('No complaints found', 404, res);

    return SuccessHandler(complaints, 200, res, 'Complaints retrieved successfully');
};

// Get a specific complaint by ID
const getComplaintById = async (req, res) => {
    const { id } = req.params;

    if (!id) return ErrorHandler('Complaint ID is required', 404, res);
    const complaint = await Complaint.findById(id).populate({
        path: 'filedBy',
        select: 'userId',
        populate: {
            path: 'userId',
            select: 'firstName lastName email'
        }
    });

    if (!complaint) return ErrorHandler('Complaint not found', 404, res);

    return SuccessHandler(complaint, 200, res, 'Complaint details retrieved successfully');
};

// Update the status of a complaint
const updateComplaintStatus = async (req, res) => {
    const { id } = req.params;
    const { status, resolutionDetails } = req.body;

    // Ensure the new status is one of the allowed ones
    if (!['under-investigation', 'resolved', 'rejected'].includes(status))
        return ErrorHandler('Invalid status update', 400, res);

    // Ensure resolution details are provided when marking as resolved
    if (status === 'resolved' && !resolutionDetails)
        return ErrorHandler(
            'Resolution details must be provided when marking complaint as resolved',
            400,
            res
        );

    const updatedComplaint = await Complaint.findByIdAndUpdate(
        id,
        {
            $set: {
                status,
                resolutionDetails: status === 'resolved' ? resolutionDetails : null
            }
        },
        { new: true, runValidators: true }
    );

    if (!updatedComplaint) return ErrorHandler('Complaint not found', 404, res);

    return SuccessHandler(updatedComplaint, 200, res, 'Complaint status updated successfully');
};

// Delete a complaint
const deleteComplaint = async (req, res) => {
    const { id } = req.params;

    if (!id) return ErrorHandler('Complaint ID is required', 404, res);

    const complaint = await Complaint.findById(id);

    if (!complaint) return ErrorHandler('Complaint not found', 404, res);

    // Admin can delete any complaint, or maybe restrict to pending? 
    // Following EC logic: Only pending complaints can be deleted
    if (complaint.status !== 'pending') {
        return ErrorHandler('Only pending complaints can be deleted', 400, res);
    }

    const response = await complaint.deleteOne();
    if (!response) return ErrorHandler('Failed to delete complaint. Please try again.', 500, res);

    return SuccessHandler(null, 200, res, 'Complaint deleted successfully');
};

export default {
    getComplaints,
    getComplaintById,
    updateComplaintStatus,
    deleteComplaint
};

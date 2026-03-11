import mongoose from 'mongoose';

// Complaint Schema
const complaintSchema = new mongoose.Schema(
  {
    complaintTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      maxlength: 1000,
      trim: true
    },
    filedBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      refPath: 'filedByRole'
    },
    filedByRole: {
      type: String,
      default: null,
      enum: {
        values: ['User', 'PollingOfficer', 'ElectionCommission', 'Candidate', 'ElectionAgent'],
        message: 'Role must be User, PollingOfficer, ElectionCommission, Candidate, ElectionAgent.'
      }
    },
    againstType: {
      type: String,
      enum: {
        values: [
          'polling-officer',
          'candidate',
          'election-commission',
          'election-agent',
          'system',
          'other'
        ],
        message:
          'againstType must be polling-officer, candidate, election-commission, election-agent, system, or other.'
      },
      default: 'Other'
    },
    againstName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true
    },
    category: {
      type: String,
      enum: ['tampering', 'corruption', 'misconduct', 'other'],
      default: 'other'
    },
    status: {
      type: String,
      enum: ['pending', 'under-investigation', 'resolved', 'rejected'],
      default: 'pending'
    },
    resolutionDetails: {
      type: String,
      default: null,
      maxlength: 1000
    }
  },
  {
    timestamps: true
  }
);

complaintSchema.index(
  {
    complaintTitle: 1,
    description: 1,
    filedBy: 1,
    filedByRole: 1,
    againstType: 1,
    electionId: 1,
    category: 1
  },
  { unique: true }
);

export default mongoose.model('Complaint', complaintSchema);

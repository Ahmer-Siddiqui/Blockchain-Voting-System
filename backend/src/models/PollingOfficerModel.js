import mongoose from 'mongoose';

const pollingOfficerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true
    },

    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PollingStation',
      default: null
    },

    incidents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
        default: []
      }
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElectionCommission',
      required: true
    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'inactive'
    }
  },
  { timestamps: true }
);

const PollingOfficer = mongoose.model('PollingOfficer', pollingOfficerSchema);

export default PollingOfficer;

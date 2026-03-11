import mongoose from 'mongoose';

const agentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    stationId: { type: mongoose.Schema.Types.ObjectId, ref: 'PollingStation', default: null },
    electionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },

    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'suspended'],
        message: 'Status must be one of: active, inactive, suspended'
      },
      default: 'inactive'
    },

    observations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Complaint',
        default: []
      }
    ]
  },
  { timestamps: true }
);

// ✅ Ensure each candidate can appoint ONE agent per station per election
agentSchema.index({ userId: 1, stationId: 1, electionId: 1 }, { unique: true });

export default mongoose.model('ElectionAgent', agentSchema);

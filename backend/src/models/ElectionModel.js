import mongoose from 'mongoose';

const electionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: null },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: {
        values: ['running', 'paused', 'completed', 'suspended'],
        message: 'Status must be one of: running, paused, completed, suspended'
      },
      default: 'paused'
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'ElectionCommission', default: null }
  },
  {
    timestamps: true,
    toJSON: { getters: true }, // Apply getters to JSON output
    toObject: { getters: true } // Apply getters to object output
  }
);

electionSchema.index({ title: 1, description: 1 }, { unique: true }); // Create a unique index on title and description fields

export default mongoose.model('Election', electionSchema);

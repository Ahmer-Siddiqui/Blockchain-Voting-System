import mongoose from 'mongoose';

const partySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, set: (v) => v.toUpperCase() },
    symbol: { type: String, required: true },
    founder: { type: String, required: true, unique: true },
    position: {
      type: [String],
      enum: ['NA', 'PP', 'PS', 'PB', 'PK'],
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'UserId is required']
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElectionCommission',
      default: null
    }
  },
  { timestamps: true }
);

partySchema.index(
  {
    founder: 1,
    name: 1
  },
  { unique: true }
);

const Party = mongoose.model('Party', partySchema);
export default Party;

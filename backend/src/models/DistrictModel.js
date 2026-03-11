import mongoose from 'mongoose';

const districtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElectionCommission',
      required: [true, 'ElectionCommissionId is required']
    }
  },
  { timestamps: true }
);

districtSchema.index(
  {
    name: 1,
    city: 1
  },
  { unique: true }
);

const District = mongoose.model('District', districtSchema);
export default District;

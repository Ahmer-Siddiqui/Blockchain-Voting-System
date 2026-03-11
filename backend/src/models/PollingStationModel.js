import mongoose from 'mongoose';

const pollingStationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: {
      location: { type: String, required: true },
      area: { type: String, required: true }
    },
    districtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'District',
      required: [true, 'DistrictId is required']
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: [true, 'ElectionId is required']
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElectionCommission',
      required: [true, 'ElectionCommissionId is required']
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'suspended'],
        message: 'Status must be one of: active, inactive, suspended'
      },
      default: 'inactive'
    }
  },
  { timestamps: true }
);

pollingStationSchema.index(
  {
    electionId: 1,
    name: 1,
    'address.location': 1,
    'address.area': 1,
    districtId: 1
  },
  { unique: true }
);

const PollingStation = mongoose.model('PollingStation', pollingStationSchema);
export default PollingStation;

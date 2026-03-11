import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema(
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
    districtIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'District',
        required: true
      }
    ],
    position: {
      type: String,
      enum: {
        values: ['NA', 'PP', 'PS', 'PB', 'PK'],
        message: '{VALUE} is not a valid position'
      },
      trim: true,
      required: true
    },
    partyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Party',
      required: [true, 'PartyId is required']
    },
    voters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      }
    ],
    documents: {
      nomination_form: {
        type: String,
        required: true,
        trim: true
      },
      tax_return: {
        type: String,
        required: true,
        trim: true
      },
      affidavit: {
        type: String,
        required: true,
        trim: true
      },
      criminal_record: {
        type: String,
        required: true,
        trim: true
      },
      party_letter: {
        type: String,
        required: true,
        trim: true
      }
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ElectionCommission',
      default: null
    },
    rejectionReason: {
      type: String,
      default: null
    },
    status: {
      type: String,
      default: 'pending',
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: '{VALUE} is not a valid status'
      }
    }
  },
  { timestamps: true }
);

const Candidate = mongoose.model('Candidate', candidateSchema);
export default Candidate;

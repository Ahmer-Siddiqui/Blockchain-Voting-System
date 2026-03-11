import Candidate from '../../models/CandidateModel.js';
import User from '../../models/UserModel.js';
import Election from '../../models/ElectionModel.js';
import ElectionAgent from '../../models/ElectionAgentModel.js';
import { validateRequiredFields } from '../helperFunctions.js';
import { uploadFileHelper } from '../../controllers/utils/helpers/api/upload.helper.js';

class CandidateService {
  async register(data) {
    const { cnic, email, password, contactNumbers } = data;

    if (!cnic) throw new Error('CNIC is required');
    if (cnic.length !== 15) throw new Error('CNIC must be 15 characters long');

    const missingFields = validateRequiredFields(data, ['email', 'password', 'contactNumbers']);
    if (missingFields) throw new Error(missingFields);

    let user = await User.findOne({ cnicNumber: cnic });
    if (!user) throw new Error('User not found');
    if (user.role.includes('Candidate'))
      throw new Error('User is already registered as a candidate');

    user.email = email;
    user.password = password;
    user.contactNumbers = contactNumbers;
    if (!user.role.includes('Candidate')) {
      user.role.push('Candidate');
    }
    user = await user.save();
    user = user.toObject();
    delete user.password;
    delete user.role;
    delete user.canVote;
    if (!user) throw new Error('Error updating user with candidate role');
    return user;
  }

  async login(email, password) {
    if (!email || !password) throw new Error('Email and password are required');

    const user = await User.findOne({ email, role: 'Candidate' }).select('+password');
    if (!user) throw new Error('Candidate not found!');

    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new Error('Invalid credentials');

    const jwtToken = user.getJWTToken('candidate');
    return jwtToken;
  }

  async uploadAsset(fileDirName, file) {
    const uploadedDirNames = [
      'candidate/symbols',
      'candidate/nomination_forms',
      'candidate/tax_returns',
      'candidate/affidavits',
      'candidate/criminal_records',
      'candidate/party_letters'
    ];
    if (!fileDirName) throw new Error('fileDirName is required.');
    if (!uploadedDirNames.includes(fileDirName))
      throw new Error('Invalid fileDirName. Must be one of: ' + uploadedDirNames.join(', '));
    if (!file) throw new Error('File is required.');

    const uploaded = await uploadFileHelper({
      file,
      fileDirname: fileDirName,
      isPublic: true
    });
    if (!uploaded || !uploaded.success) {
      throw new Error(uploaded?.error || 'File upload failed');
    }

    return { fileUrl: uploaded.fileUrl, fileName: uploaded.fileName };
  }

  async updateProfile(userId, data) {
    const { electionId, party, symbol, documents, position } = data;

    // Validate required fields
    const requiredFields = ['electionId', 'party', 'symbol', 'documents', 'position'];
    const validationError = validateRequiredFields(data, requiredFields);
    if (validationError) throw new Error(validationError);

    const requiredDocs = [
      'nomination_form',
      'tax_return',
      'affidavit',
      'criminal_record',
      'party_letter'
    ];
    const missingDoc = requiredDocs.find((doc) => !documents?.[doc]);
    if (missingDoc) {
      throw new Error(`Missing required document: ${missingDoc}`);
    }

    // Validate user
    const user = await User.findOne({ _id: userId, role: 'Candidate' });
    if (!user) throw new Error('Candidate user not found');

    // Check if candidate already exists
    const existingCandidate = await Candidate.findOne({ userId });
    if (existingCandidate) throw new Error('Candidate already registered');

    // Validate election
    const election = await Election.findById(electionId);
    if (!election) throw new Error('Election not found');

    if (['completed', 'suspended'].includes(election.status) || !election.approvedBy)
      throw new Error(
        'Cannot register for this election because it completed, suspended or not approved by EC'
      );

    // Create candidate profile
    const newCandidate = await Candidate.create({
      userId,
      electionId,
      party,
      symbol,
      documents,
      position
    });

    if (!newCandidate) {
      throw new Error('Error creating candidate profile');
    }

    return newCandidate;
  }

  async assignOrRemoveAgentRole(candidateId, userId) {
    // Step 1: Find the user
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Step 2: Determine whether to add or remove the role in User model
    const hasRole = user.role.includes('ElectionAgent');
    const updateUser = hasRole
      ? { $pull: { role: 'ElectionAgent' } }
      : { $addToSet: { role: 'ElectionAgent' } };

    // Step 3: Update the User model
    const updatedUser = await User.findByIdAndUpdate(userId, updateUser, {
      new: true,
      runValidators: true
    }).select('-password -__v'); // optional: exclude sensitive fields

    if (!updatedUser) throw new Error('Failed to toggle user role');

    let message = hasRole
      ? 'ElectionAgent role removed successfully'
      : 'ElectionAgent role assigned successfully';
    const electionAgent = await ElectionAgent.findOne({ userId });

    if (!electionAgent) {
      // Add to ElectionAgent if the role is being added to User
      const response = await ElectionAgent.create({
        userId,
        assignedBy: candidateId
      });
      if (!response) throw new Error('Election Agent not created');
    }

    return message;
  }

  async getCredentials(id, userType) {
    const user = await Candidate.findById(id)
      .populate('userId', 'profilePic firstName lastName email contactNumbers')
      .select('_id electionId')
      .lean();

    if (!user) throw new Error('Candidate credentials not found');
    const latestElection = await Election.findOne().sort({ createdAt: -1 });
    const electionId = latestElection?._id;

    return { ...user.userId, _id: user?._id, userType: userType, electionId };
  }

  async updateStatus(id, ecUserId, status, rejectionReason) {
    if (!status) {
      throw new Error('Status is required');
    }

    // 1. Find candidate
    let candidate = await Candidate.findById(id);
    if (!candidate) throw new Error('Candidate not found');

    // 2. Only pending candidates can be updated
    if (candidate.status !== 'pending') {
      throw new Error(`Candidate is already ${candidate.status} and cannot be updated`);
    }

    // 3. Handle approval
    if (status === 'approved') {
      candidate.status = 'approved';
    }

    // 4. Handle rejection
    else if (status === 'rejected') {
      if (!rejectionReason) throw new Error('Rejection reason is required');

      candidate.status = 'rejected';
      candidate.rejectionReason = rejectionReason;
    }

    // 5. Invalid status
    else {
      throw new Error('Invalid status. Must be "approved" or "rejected".');
    }

    // 6. Save changes
    candidate.approvedBy = ecUserId; // must store who approved
    candidate = await candidate.save();
    if (!candidate) throw new Error('Failed to update candidate');

    return candidate;
  }
}

export default new CandidateService();

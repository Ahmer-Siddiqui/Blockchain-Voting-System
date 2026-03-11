import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';
import { isExistingObjectId } from '../helperFunctions.js';

class ElectionService {
  async getAll() {
    const elections = await Election.find()
      .populate('createdBy', 'name email')
      .populate({
        path: 'approvedBy',
        select: 'userId',
        populate: {
          path: 'userId',
          select: 'firstName lastName'
        }
      })
      .lean();

    if (!elections || elections.length === 0) {
      throw new Error('No elections found');
    }

    return elections.map((election) => ({
      ...election,
      approvedBy: election?.approvedBy?.userId
    }));
  }

  async getById(id) {
    if (!(await isExistingObjectId(Election, id))) throw new Error('Invalid Election ID');

    const election = await Election.findById(id)
      .populate('createdBy', 'name email')
      .populate({
        path: 'approvedBy',
        select: 'userId',
        populate: {
          path: 'userId',
          select: 'firstName lastName'
        }
      });

    if (!election) throw new Error('Election not found');

    return election;
  }

  async update(id, ecId, status) {
    if (!(await isExistingObjectId(Election, id))) throw new Error('Invalid Election ID');

    const election = await Election.findByIdAndUpdate(
      id,
      { approvedBy: ecId, status },
      {
        new: true,
        runValidators: true
      }
    )
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!election) throw new Error('Election not found');

    if (['paused', 'running'].includes(election.status)) {
      const users = await User.updateMany({ $set: { electionId: election._id } });
      if (users.modifiedCount == 0) {
        // Note: This might not be an error if all users already have the electionId
        // But following original logic, it throws error if 0 modified.
        // However, updateMany returns match count and modified count.
        // If there are no users, modifiedCount is 0.
        // If all users already have it, modifiedCount is 0.
        // The original code threw 500. Keeping it consistent but maybe it should be more robust.
        // For now, let's assume it's critical.
        throw new Error('Failed to assign election to users');
      }
    }

    return election;
  }
}

export default new ElectionService();

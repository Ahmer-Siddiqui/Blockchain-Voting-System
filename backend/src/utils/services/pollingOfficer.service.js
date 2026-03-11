import PollingOfficer from '../../models/PollingOfficerModel.js';
import PollingStation from '../../models/PollingStationModel.js';
import Election from '../../models/ElectionModel.js';
import User from '../../models/UserModel.js';
import { validateRequiredFields } from '../helperFunctions.js';

class PollingOfficerService {
  async create(createdBy, data) {
    const { userId, electionId, stationId, status } = data;

    // Validate user
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    // Validate election
    const election = await Election.findById(electionId);
    if (!election) throw new Error('Election not found');

    if (election.status !== 'paused')
      throw new Error('Cannot assign polling officers to an active election');

    if (stationId) {
      // Validate station (if provided)
      const station = await PollingStation.findById(stationId);
      if (!station) throw new Error('Polling station not found');
      if (station.status !== 'inactive')
        throw new Error('Cannot assign polling officers to an active polling station');
    }

    // Prevent duplicates
    const existingOfficer = await PollingOfficer.findOne({ userId, electionId });
    if (existingOfficer) throw new Error('Polling officer already assigned to this election');

    const newOfficer = await PollingOfficer.create({
      userId,
      electionId,
      stationId: stationId || null,
      createdBy,
      status: status || 'inactive'
    });

    if (!newOfficer) throw new Error('Failed to create polling officer');

    user.role.push('PollingOfficer');
    await user.save();

    return newOfficer;
  }

  async getAll(query) {
    const { status, electionId, stationId } = query;
    const filter = {};
    if (status) filter.status = status;
    if (electionId) filter.electionId = electionId;
    if (stationId) filter.stationId = stationId;

    const pollingOfficers = await PollingOfficer.find(filter)
      .populate('userId', 'firstName lastName email phoneNumber profileImage')
      .populate('stationId', 'name')
      .populate('electionId', 'title')
      .populate({
        path: 'createdBy',
        select: 'userId',
        populate: {
          path: 'userId',
          select: 'firstName lastName'
        }
      })
      .lean();

    if (!pollingOfficers || pollingOfficers.length === 0) {
      throw new Error('Polling officers not found');
    }

    return pollingOfficers.map((officer) => ({
      ...officer,
      createdBy: officer.createdBy?.userId
    }));
  }

  async getById(id) {
    if (!id) throw new Error('Polling officer ID is required');

    const pollingOfficer = await PollingOfficer.findById(id).select(
      'status stationId userId electionId'
    );
    if (!pollingOfficer) {
      throw new Error('Polling officer not found');
    }
    return pollingOfficer;
  }

  async update(id, data) {
    const { status, stationId } = data;

    if (!id) throw new Error('Polling officer ID is required');

    let pollingOfficer = await PollingOfficer.findById(id);
    if (!pollingOfficer) throw new Error('Polling officer not found');

    if (stationId) {
      const station = await PollingStation.findById(stationId);
      if (!station) throw new Error('Polling station not found');

      let existingOfficer = await PollingOfficer.findOne({ stationId });
      if (existingOfficer && existingOfficer._id.toString() !== id)
        throw new Error('Polling station already assigned to another polling officer');

      pollingOfficer.stationId = stationId;
    }

    if (status) pollingOfficer.status = status;

    const response = await pollingOfficer.save();
    if (!response) throw new Error('Failed to update polling officer');

    return pollingOfficer;
  }

  async delete(id) {
    if (!id) throw new Error('Polling officer ID is required');

    const pollingOfficer = await PollingOfficer.findById(id);
    if (!pollingOfficer) throw new Error('Polling officer not found');

    if (pollingOfficer.stationId)
      throw new Error('Cannot delete polling officer assigned to a polling station');

    const user = await User.findById(pollingOfficer.userId);
    if (user) {
      user.role = user.role.filter((role) => role !== 'PollingOfficer');
      const response = await user.save();
      if (!response) throw new Error('Failed to update user roles');
    }

    const response = await pollingOfficer.deleteOne();
    if (!response) throw new Error('Failed to delete polling officer');

    return response;
  }
}

export default new PollingOfficerService();

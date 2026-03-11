import PollingStation from '../../models/PollingStationModel.js';
import Election from '../../models/ElectionModel.js';
import Candidate from '../../models/CandidateModel.js';
import { isExistingObjectId } from '../helperFunctions.js';

class PollingStationService {
  async createMany(userId, electionId, pollingStationData, status = 'inactive') {
    const isElectionId = await isExistingObjectId(Election, electionId);
    if (!isElectionId) throw new Error('Invalid electionId');

    const election = await Election.findById(electionId);
    if (['completed', 'suspended'].includes(election.status) || !election.approvedBy) {
      throw new Error(
        'Cannot add polling stations to a completed, suspended, or unapproved election'
      );
    }

    if (!Array.isArray(pollingStationData) || pollingStationData.length === 0) {
      throw new Error('No polling station data available to create');
    }

    const pollingStationDataWithCreator = pollingStationData.map((station) => ({
      ...station,
      electionId,
      createdBy: userId,
      status
    }));

    const pollingStations = await PollingStation.insertMany(pollingStationDataWithCreator);
    if (!pollingStations) throw new Error('Polling station not created');

    return pollingStations;
  }

  async create(userId, data) {
    const { name, address, electionId, status = 'inactive' } = data;

    const isElectionId = await isExistingObjectId(Election, electionId);
    if (!isElectionId) throw new Error('Invalid electionId');

    const election = await Election.findById(electionId);
    if (['completed', 'suspended'].includes(election.status) || !election.approvedBy) {
      throw new Error(
        'Cannot add polling stations to a completed, suspended, or unapproved election'
      );
    }

    const pollingStation = await PollingStation.create({
      name,
      address,
      electionId,
      createdBy: userId,
      status
    });

    if (!pollingStation) throw new Error('Polling station not created');

    return pollingStation;
  }

  async getAll() {
    const pollingStations = await PollingStation.find()
      .populate({
        path: 'electionId',
        select: 'title startDate endDate'
      })
      .populate({
        path: 'createdBy',
        select: 'userId',
        populate: {
          path: 'userId',
          select: 'firstName lastName'
        }
      })
      .lean();

    if (!pollingStations || pollingStations.length === 0) {
      throw new Error('Polling station not found');
    }

    return pollingStations.map((pollingStation) => ({
      ...pollingStation,
      createdBy: pollingStation?.createdBy?.userId,
      candidates: pollingStation.candidates?.length
    }));
  }

  async getNames() {
    const stations = await PollingStation.find().select('name').lean();

    if (!stations || stations.length === 0) throw new Error('No stations found');

    return stations.map((station) => ({
      label: `${station?.name || '-'}`,
      value: station._id
    }));
  }

  async getById(id) {
    if (!id) throw new Error('Polling station ID is required');

    const pollingStation = await PollingStation.findById(id)
      .populate({
        path: 'electionId',
        select: 'title startDate endDate'
      })
      .populate({
        path: 'createdBy',
        select: 'firstName lastName email'
      });

    if (!pollingStation) {
      throw new Error('Polling station not found');
    }

    return pollingStation;
  }

  async update(id, data) {
    const { name, status, address, electionId, candidates } = data;

    if (!id) throw new Error('Polling station ID is required');

    const isPollingStation = await isExistingObjectId(PollingStation, id);
    if (!isPollingStation) throw new Error('Invalid pollingStationId');

    const pollingStation = await PollingStation.findById(id);
    if (!pollingStation) throw new Error('Polling station not found');

    if (name) pollingStation.name = name;
    if (status) pollingStation.status = status;
    if (address) pollingStation.address = address;

    if (electionId) {
      const isElectionValid = await isExistingObjectId(Election, electionId);
      if (!isElectionValid) throw new Error('Invalid electionId');
      const election = await Election.findById(electionId);
      if (!election) throw new Error('Election not found');
      if (election.status === 'completed' || election.status === 'suspended') {
        throw new Error('Cannot assign polling station to a completed or suspended election');
      }
      pollingStation.electionId = electionId;
    }

    if (candidates) {
      if (!Array.isArray(candidates)) {
        throw new Error('Candidates must be an array of candidate IDs');
      }

      for (const candidateId of candidates) {
        const isCandidateValid = await isExistingObjectId(Candidate, candidateId);
        if (!isCandidateValid) {
          throw new Error(`Invalid candidateId: ${candidateId}`);
        }
      }

      const uniqueCandidates = [
        ...new Set([...pollingStation.candidates.map((id) => id.toString()), ...candidates])
      ];

      pollingStation.candidates = uniqueCandidates;
    }

    const updatedPollingStation = await pollingStation.save();
    if (!updatedPollingStation) throw new Error('Polling station not found');

    return updatedPollingStation;
  }

  async delete(id) {
    if (!id) throw new Error('Polling station ID is required');

    const isPollingStation = await isExistingObjectId(PollingStation, id);
    if (!isPollingStation) throw new Error('Invalid pollingStationId');

    const pollingStation = await PollingStation.findById(id);
    if (!pollingStation) throw new Error('Polling station not found');
    if (pollingStation.status !== 'inactive')
      throw new Error('Only inactive polling stations can be deleted');

    const response = await pollingStation.deleteOne();
    if (!response) throw new Error('Polling station not deleted');

    return response;
  }
}

export default new PollingStationService();

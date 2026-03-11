// // Models
import PollingStation from '../../models/PollingStationModel.js';
import Election from '../../models/ElectionModel.js';
import PollingOfficer from '../../models/PollingOfficerModel.js';
import User from '../../models/UserModel.js';
import Candidate from '../../models/CandidateModel.js';
import District from '../../models/DistrictModel.js';

// // Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields, isExistingObjectId } from '../../utils/helperFunctions.js';

// Constants
import pollingStationData from '../../constant/initials/pollingStation.js';

const getCityFromArea = (area) => {
  // "Clifton, Karachi" → "Karachi"
  return area.split(',').pop().trim();
};


const createPollingStationBulk = async (req, res) => {
  const ecId = req.user._id;
  const { electionId, status = 'inactive' } = req.body;

  const isElectionId = await isExistingObjectId(Election, electionId);
  if (!isElectionId) return ErrorHandler('Invalid electionId', 400, res);

  const election = await Election.findById(electionId);
  if (['completed', 'suspended'].includes(election.status) || !election.approvedBy) {
    return ErrorHandler(
      'Cannot add polling stations to a completed, suspended, or unapproved election',
      400,
      res
    );
  }

  if (!Array.isArray(pollingStationData) || pollingStationData.length === 0) {
    return ErrorHandler('No polling station data available to create', 400, res);
  }

  /** 1. Get all districts */
  const districts = await District.find();

  /** 2. Group districts by city */
  const districtsByCity = {};
  districts.forEach((d) => {
    if (!districtsByCity[d.city]) districtsByCity[d.city] = [];
    districtsByCity[d.city].push(d);
  });

  /** 3. Group polling stations by city */
  const stationsByCity = {};
  pollingStationData.forEach((station) => {
    const city = getCityFromArea(station.address.area);
    if (!stationsByCity[city]) stationsByCity[city] = [];
    stationsByCity[city].push(station);
  });

  /** 4. Assign 2 stations per district */
  const finalStations = [];

  for (const city in districtsByCity) {
    const cityDistricts = districtsByCity[city];
    const cityStations = stationsByCity[city] || [];

    let stationIndex = 0;

    for (const district of cityDistricts) {
      for (let i = 0; i < 2; i++) {
        if (!cityStations[stationIndex]) break;

        finalStations.push({
          ...cityStations[stationIndex],
          electionId,
          createdBy: ecId,
          status,
          districtId: district._id
        });

        stationIndex++;
      }
    }
  }

  if (!finalStations.length) {
    return ErrorHandler('No polling stations assigned to districts', 400, res);
  }

  await PollingStation.insertMany(finalStations);

  return SuccessHandler(
    { totalCreated: finalStations.length },
    201,
    res,
    'Polling stations created and assigned successfully!'
  );
};


const create = async (req, res) => {
  const userId = req.user._id;
  const { name, address, electionId, districtId, status = 'inactive' } = req.body;
  console.log(req.body);

  let requiredFields = ['name', 'address', 'electionId', 'districtId'];
  let missingFields = validateRequiredFields(req.body, requiredFields);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  requiredFields = ['area', 'location'];
  missingFields = validateRequiredFields(address, requiredFields);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  const isElectionId = await isExistingObjectId(Election, electionId);
  if (!isElectionId) return ErrorHandler('Invalid electionId', 400, res);

  const isDistrictId = await isExistingObjectId(District, districtId);
  if (!isDistrictId) return ErrorHandler('Invalid districtId', 400, res);

  const district = await District.findById(districtId);
  if (!district) return ErrorHandler('District not found', 404, res);

  const election = await Election.findById(electionId);
  if (['completed', 'suspended'].includes(election.status) || !election.approvedBy)
    return ErrorHandler(
      'Cannot add polling stations to a completed, suspended, or unapproved election',
      400,
      res
    );

  const pollingStation = await PollingStation.create({
    name,
    address,
    electionId,
    districtId,
    createdBy: userId,
    status
  });

  if (!pollingStation) return ErrorHandler('Polling station not created', 400, res);

  return SuccessHandler(null, 201, res, 'Polling station created!');
};

const getPollingStation = async (req, res) => {
  const pollingStations = await PollingStation.find()
    .populate({
      path: 'electionId',
      select: 'title startDate endDate'
    })
    .populate({
      path: 'districtId',
      select: 'name city'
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

  if (pollingStations?.length === 0) {
    return ErrorHandler('Polling station not found', 404, res);
  }

  const updatedPollingStation = pollingStations?.map((pollingStation) => {
    const fields = {
      ...pollingStation,
      address: {
        area: pollingStation?.address?.area,
        location: pollingStation?.address?.location,
        district: pollingStation?.districtId?.name,
        city: pollingStation?.districtId?.city
      },
      createdBy: pollingStation?.createdBy?.userId
    };

    delete fields.districtId;

    return fields;
  });

  return SuccessHandler(updatedPollingStation, 200, res, 'Polling stations fetched successfully!');
};

const getPollingStationNames = async (req, res) => {
  const stations = await PollingStation.find().select('name').lean();

  if (!stations || stations.length === 0) return ErrorHandler('No stations found', 404, res);

  const updatedDetails = stations.map((station) => {
    return {
      label: `${station?.name || '-'}`,
      value: station._id
    };
  });

  return SuccessHandler(updatedDetails, 200, res, 'Stations fetched successfully!');
};

const getSinglePollingStation = async (req, res) => {
  const { id } = req.params;

  if (!id) return ErrorHandler('Polling station ID is required', 400, res);

  const pollingStation = await PollingStation.findById(id)
    .populate({
      path: 'createdBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();

  if (!pollingStation) {
    return ErrorHandler('Polling station not found', 404, res);
  }

  const fields = {
    ...pollingStation,
    address: {
      area: pollingStation?.address?.area,
      location: pollingStation?.address?.location
    },
    createdBy: pollingStation?.createdBy?.userId,
    candidates: pollingStation?.candidates?.length || 0
  };

  return SuccessHandler(fields, 200, res, 'Polling station fetched successfully!');
};

const updatePollingStation = async (req, res) => {
  const { id: pollingStationId } = req.params;
  const { name, status, address, electionId, districtId } = req.body;

  if (!pollingStationId) return ErrorHandler('Polling station ID is required', 400, res);

  const isPollingStation = await isExistingObjectId(PollingStation, pollingStationId);
  if (!isPollingStation) return ErrorHandler('Invalid pollingStationId', 400, res);

  const pollingStation = await PollingStation.findById(pollingStationId);
  if (!pollingStation) return ErrorHandler('Polling station not found', 404, res);
  // if (pollingStation.status !== 'inactive')
  //   return ErrorHandler('Only inactive polling stations can be updated', 400, res);

  if (name) pollingStation.name = name;
  if (status) pollingStation.status = status;

  if (address) {
    const requiredFields = ['area', 'location'];
    const missingFields = validateRequiredFields(address, requiredFields);
    if (missingFields && missingFields.length > 0)
      return ErrorHandler(`Missing fields: ${missingFields.join(', ')}`, 400, res);
    pollingStation.address = address;
  }

  if (electionId) {
    const isElectionValid = await isExistingObjectId(Election, electionId);
    if (!isElectionValid) return ErrorHandler('Invalid electionId', 400, res);
    const election = await Election.findById(electionId);
    if (!election) return ErrorHandler('Election not found', 404, res);
    if (election.status === 'completed' || election.status === 'suspended') {
      return ErrorHandler(
        'Cannot assign polling station to a completed or suspended election',
        400,
        res
      );
    }
    pollingStation.electionId = electionId;
  }

  // if (candidates) {
  //   if (!Array.isArray(candidates)) {
  //     return ErrorHandler('Candidates must be an array of candidate IDs', 400, res);
  //   }

  //   // Validate all candidate IDs
  //   for (const candidateId of candidates) {
  //     const isCandidateValid = await isExistingObjectId(Candidate, candidateId);
  //     if (!isCandidateValid) {
  //       return ErrorHandler(`Invalid candidateId: ${candidateId}`, 400, res);
  //     }
  //   }

  //   // Merge and remove duplicates
  //   const uniqueCandidates = [
  //     ...new Set([...pollingStation.candidates.map((id) => id.toString()), ...candidates])
  //   ];

  //   pollingStation.candidates = uniqueCandidates;
  // }
  if (districtId) {
    const isDistrictValid = await isExistingObjectId(District, districtId);
    if (!isDistrictValid) return ErrorHandler('Invalid districtId', 400, res);
    const district = await District.findById(districtId);
    if (!district) return ErrorHandler('District not found', 404, res);
    pollingStation.districtId = districtId;
  }

  // ✅ Update polling station
  const updatedPollingStation = await pollingStation.save();

  if (!updatedPollingStation) return ErrorHandler('Polling station not found', 404, res);

  return SuccessHandler(updatedPollingStation, 200, res, 'Polling station updated successfully!');
};

const deletePollingStation = async (req, res) => {
  const { id } = req.params;
  if (!id) return ErrorHandler('Polling station ID is required', 400, res);

  const isPollingStation = await isExistingObjectId(PollingStation, id);
  if (!isPollingStation) return ErrorHandler('Invalid pollingStationId', 400, res);

  const pollingStation = await PollingStation.findById(id);
  if (!pollingStation) return ErrorHandler('Polling station not found', 404, res);
  if (pollingStation.status !== 'inactive')
    return ErrorHandler('Only inactive polling stations can be deleted', 400, res);

  const response = await pollingStation.deleteOne();
  if (!response) return ErrorHandler('Polling station not deleted', 400, res);

  return SuccessHandler(null, 200, res, 'Polling station deleted successfully!');
};

export default {
  create,
  createPollingStationBulk,
  getPollingStation,
  getSinglePollingStation,
  getPollingStationNames,
  updatePollingStation,
  deletePollingStation
};

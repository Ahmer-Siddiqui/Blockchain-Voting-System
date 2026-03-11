import express from 'express';
const router = express.Router();

// // Controllers
import electionCommission from '../../controllers/election-commission/index.js';
import election from '../../controllers/election-commission/electionController.js';
import pollingStation from '../../controllers/election-commission/pollingStationController.js';
import pollingOfficer from '../../controllers/election-commission/pollingOfficerController.js';
import candidate from '../../controllers/election-commission/candidateController.js';
import electionAgent from '../../controllers/election-commission/electionAgentController.js';
import voter from '../../controllers/election-commission/voterController.js';
import complaint from '../../controllers/election-commission/complaintController.js';
import user from '../../controllers/election-commission/userController.js';
import district from '../../controllers/election-commission/districtController.js';
import party from '../../controllers/election-commission/partyController.js';


// // Middlewares
import { isAuthenticated, isElectionCommission } from '../../middleware/AuthMiddleware.js';
import { paramIdChecker } from '../../middleware/BasicMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';
const onlyElectionCommissionAccess = [isAuthenticated, isElectionCommission];
const validateMiddleware = [paramIdChecker];
const validationArr = [...onlyElectionCommissionAccess, ...validateMiddleware];

// // Auth
router.route('/login').post(asyncHandler(electionCommission.login)); //Completed
router
  .route('/get-credentials')
  .get(onlyElectionCommissionAccess, asyncHandler(electionCommission.getCredentials));
// router.route('/get-admins').get(onlyAdminAccess, asyncHandler(electionCommission.getAdmins));
router.route('/forget-password').post(asyncHandler(electionCommission.forgetPassword));
router.route('/reset-password/:id/:token').put(asyncHandler(electionCommission.resetPassword));
router.route('/change-password').put(onlyElectionCommissionAccess, asyncHandler(electionCommission.changePassword));
// router.route('/:id').delete(validationArr, asyncHandler(electionCommission.deleteAdmin));
// router.route('/update-profile').put(onlyAdminAccess, asyncHandler(electionCommission.updateProfile))
// router.route('/update-credentials').put(onlyAdminAccess, asyncHandler(electionCommission.updateCredentials));

// Election
router.route('/election').get(onlyElectionCommissionAccess, asyncHandler(election.getElections));
router
  .route('/election/:id')
  .get(validationArr, asyncHandler(election.getElectionById))
  .put(validationArr, asyncHandler(election.updateElection));

//  Polling Station
router
  .route('/polling-station')
  .post(onlyElectionCommissionAccess, asyncHandler(pollingStation.create))
  .get(onlyElectionCommissionAccess, asyncHandler(pollingStation.getPollingStation));
router
  .route('/polling-station/names')
  .get(onlyElectionCommissionAccess, asyncHandler(pollingStation.getPollingStationNames));
router
  .route('/polling-station/bulk')
  .post(onlyElectionCommissionAccess, asyncHandler(pollingStation.createPollingStationBulk));
router
  .route('/polling-station/:id')
  .put(validationArr, asyncHandler(pollingStation.updatePollingStation))
  .get(validationArr, asyncHandler(pollingStation.getSinglePollingStation))
  .delete(validationArr, asyncHandler(pollingStation.deletePollingStation));

// Polling Officer
router
  .route('/polling-officer')
  .get(onlyElectionCommissionAccess, asyncHandler(pollingOfficer.getPollingOfficer));
router
  .route('/polling-officer/:id')
  .put(validationArr, asyncHandler(pollingOfficer.updatePollingOfficer))
  .delete(validationArr, asyncHandler(pollingOfficer.deletePollingOfficer))
  .get(validationArr, asyncHandler(pollingOfficer.getSinglePollingOfficer));

// User
router
  .route('/assign-role/:userId')
  .patch(validationArr, asyncHandler(electionCommission.assignOrRemoveUserRole));
router
  .route('/role-link/:userId')
  .get(validationArr, asyncHandler(electionCommission.generateRoleLink));
router.route('/user').get(onlyElectionCommissionAccess, asyncHandler(user.getUsers));
// Candidate
router.route('/candidate').get(validationArr, asyncHandler(candidate.getCandidates));
router.route('/candidate/:id').patch(validationArr, asyncHandler(candidate.updateCandidate));

// Election Agent
router.route('/election-agent').get(validationArr, asyncHandler(electionAgent.getAgents));
router.route('/election-agent/:id').get(validationArr, asyncHandler(electionAgent.getAgentById));

// Voter
router.route('/voter').get(validationArr, asyncHandler(voter.getVoters));
router.route('/voter/bulk').put(onlyElectionCommissionAccess, asyncHandler(voter.updateVoterBulk));
router
  .route('/voter/:id')
  .get(validationArr, asyncHandler(voter.getVoterById))
  .put(validationArr, asyncHandler(voter.updateVoter));

// Complaint
router.route('/complaint').get(onlyElectionCommissionAccess, asyncHandler(complaint.getComplaints));
router
  .route('/complaint/:id')
  .get(validationArr, asyncHandler(complaint.getComplaintById))
  .put(validationArr, asyncHandler(complaint.updateComplaintStatus))
  .delete(validationArr, asyncHandler(complaint.deleteComplaint));
// District
router
  .route('/district/bulk')
  .post(onlyElectionCommissionAccess, asyncHandler(district.createDistrictBulk));
router
  .route('/district')
  .post(onlyElectionCommissionAccess, asyncHandler(district.createDistrict))
  .get(onlyElectionCommissionAccess, asyncHandler(district.getDistricts));
router
  .route('/district/names')
  .get(onlyElectionCommissionAccess, asyncHandler(district.getDistrictNames));
router
  .route('/district/:id')
  .get(validationArr, asyncHandler(district.getDistrictById))
  .put(validationArr, asyncHandler(district.updateDistrict))
  .delete(validationArr, asyncHandler(district.deleteDistrict));

// Party
router.route('/party').get(onlyElectionCommissionAccess, asyncHandler(party.getParty));
router
  .route('/party/:id')
  .get(validationArr, asyncHandler(party.getSingleParty))
  .put(validationArr, asyncHandler(party.updateParty))
  .delete(validationArr, asyncHandler(party.deleteParty));

export default router;

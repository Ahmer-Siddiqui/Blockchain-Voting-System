import express from 'express';
const router = express.Router();

// Controllers
import auth from '../../controllers/admin/index.js';
import electionCommission from '../../controllers/admin/electionCommissionController.js';
import election from '../../controllers/admin/electionController.js';
import developer from '../../controllers/admin/developerController.js';
import pollingStation from '../../controllers/admin/pollingStationController.js';
import pollingOfficer from '../../controllers/admin/pollingOfficerController.js';
import electionAgent from '../../controllers/admin/electionAgentController.js';
import candidate from '../../controllers/admin/candidateController.js';
import user from '../../controllers/admin/userController.js';
import complaint from '../../controllers/admin/complaintController.js';
import party from '../../controllers/admin/partyController.js';
import district from '../../controllers/admin/districtController.js';

// Middlewares
import { isAuthenticated, isAdmin, SuperAuth } from '../../middleware/AuthMiddleware.js';
import { DevAccessAPIOnly, paramIdChecker } from '../../middleware/BasicMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';
const onlyAdminAccess = [isAuthenticated, isAdmin];
const validateMiddleware = [paramIdChecker];
const validationArr = [...onlyAdminAccess, ...validateMiddleware];

// Auth
router.route('/create').post(onlyAdminAccess, asyncHandler(auth.create)); // Completed
router.route('/login').post(asyncHandler(auth.login)); // Completed
router.route('/get-credentials').get(onlyAdminAccess, asyncHandler(auth.getCredentials));
router.route('/upload-file').post(onlyAdminAccess, asyncHandler(auth.uploadAsset));
router.route('/get-admins').get(onlyAdminAccess, asyncHandler(auth.getAdmins));
router.route('/forget-password').post(asyncHandler(auth.forgetPassword));
router.route('/reset-password/:id/:token').put(asyncHandler(auth.resetPassword));
router.route('/change-password').put(onlyAdminAccess, asyncHandler(auth.changePassword));
// router.route('/:id').delete(validationArr, asyncHandler(auth.deleteAdmin));
// router.route('/update-profile').put(onlyAdminAccess, asyncHandler(auth.updateProfile))
// router.route('/update-credentials').put(onlyAdminAccess, asyncHandler(auth.updateCredentials));

// Developer
// router.route("/developer/initialize-app").post([DevAccessAPIOnly, SuperAuth], developer.init);
// router.route("/developer/clear-db").delete([DevAccessAPIOnly, SuperAuth], developer.clearDb);
router.route('/developer/initialize-app').post(SuperAuth, developer.init); // Completed
router.route('/developer/clear-db').delete(SuperAuth, developer.clearDb); // Completed

// Election
router
  .route('/election')
  .post(onlyAdminAccess, asyncHandler(election.createElection))
  .get(onlyAdminAccess, asyncHandler(election.getElections));
router
  .route('/election/:id')
  .get(onlyAdminAccess, asyncHandler(election.getElectionById))
  .delete(onlyAdminAccess, asyncHandler(election.deleteElection))
  .put(onlyAdminAccess, asyncHandler(election.updateElection));

// // Election Commission
router
  .route('/election-commission')
  .post(onlyAdminAccess, asyncHandler(electionCommission.create))
  .get(onlyAdminAccess, asyncHandler(electionCommission.getAll)); // Completed
router
  .route('/election-commission/:id')
  .delete(validationArr, asyncHandler(electionCommission.deleteSingle))
  .get(validationArr, asyncHandler(electionCommission.getSingle));

//  Polling Station
router
  .route('/polling-station')
  .get(onlyAdminAccess, asyncHandler(pollingStation.getPollingStation));
router
  .route('/polling-station/:id')
  .get(validationArr, asyncHandler(pollingStation.getSinglePollingStation));

// Polling Officer
router
  .route('/polling-officer')
  .get(onlyAdminAccess, asyncHandler(pollingOfficer.getPollingOfficer));
router
  .route('/polling-officer/:id')
  .get(validationArr, asyncHandler(pollingOfficer.getSinglePollingOfficer));

// Election Agent
router.route('/election-agent').get(onlyAdminAccess, asyncHandler(electionAgent.getAgents));
router.route('/election-agent/:id').get(validationArr, asyncHandler(electionAgent.getAgentById));

// Candidate
router.route('/candidate').get(onlyAdminAccess, asyncHandler(candidate.getCandidates));
router.route('/candidate/:id').get(validationArr, asyncHandler(candidate.getCandidateById));

// Voters
router.route('/voter').get(onlyAdminAccess, asyncHandler(auth.getVoters));

// User
router
  .route('/user')
  .post(onlyAdminAccess, asyncHandler(user.createUser))
  .get(onlyAdminAccess, asyncHandler(user.getUsers)); // Completed
router
  .route('/user/:id')
  .delete(validationArr, asyncHandler(user.deleteUser))
  .put(validationArr, asyncHandler(user.updateUser))
  .get(validationArr, asyncHandler(user.getUserById));

// General API
router
  .route('/assign-role/:userId')
  .patch(onlyAdminAccess, asyncHandler(auth.assignOrRemoveElectionCommissionRole));
router.route('/role-link/:userId').get(onlyAdminAccess, asyncHandler(auth.generateRoleLink));

// Party
router.route('/party').get(onlyAdminAccess, asyncHandler(party.getParty));
router.route('/party/:id').get(validationArr, asyncHandler(party.getPartyById));

// District
router.route('/district').get(onlyAdminAccess, asyncHandler(district.getDistricts));
router.route('/district/:id').get(validationArr, asyncHandler(district.getDistrictById));

// Complaint
router.route('/complaint').get(onlyAdminAccess, asyncHandler(complaint.getComplaints));
router
  .route('/complaint/:id')
  .get(validationArr, asyncHandler(complaint.getComplaintById))
  .put(validationArr, asyncHandler(complaint.updateComplaintStatus))
  .delete(validationArr, asyncHandler(complaint.deleteComplaint));

export default router;

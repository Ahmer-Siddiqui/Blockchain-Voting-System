import express from 'express';
const router = express.Router();

// // Controller
import auth from '../../controllers/candidate/index.js';
import electionAgent from '../../controllers/candidate/electionAgentController.js';
import complaint from '../../controllers/candidate/complaintController.js';
import user from '../../controllers/candidate/userController.js';
import district from '../../controllers/candidate/districtController.js';
import party from '../../controllers/candidate/partyController.js';
import pollingStation from '../../controllers/candidate/pollingStationController.js';

// Utils
import asyncHandler from '../../utils/asyncHandler.js';

// // Middlewares
import { isAuthenticated, isCandidate } from '../../middleware/AuthMiddleware.js';
import { paramIdChecker } from '../../middleware/BasicMiddleware.js';
const onlyCandidateAccess = [isAuthenticated, isCandidate];
const validateMiddleware = [paramIdChecker];
const validationArr = [...onlyCandidateAccess, ...validateMiddleware];

// // Auth
router.route('/register').post(asyncHandler(auth.register));
router.route('/login').post(asyncHandler(auth.login));
router.route('/upload-file').post(isAuthenticated, asyncHandler(auth.uploadAsset));
router.route('/update-profile').put(isAuthenticated, asyncHandler(auth.updateProfile));
router.route('/get-credentials').get(isAuthenticated, asyncHandler(auth.getCredentials));

router.route('/forget-password').post(asyncHandler(auth.forgetPassword));
router.route('/reset-password/:id/:token').put(asyncHandler(auth.resetPassword));
router.route('/change-password').put(onlyCandidateAccess, asyncHandler(auth.changePassword));
// router.route('/update-credentials').put(onlyMerchantAccess, asyncHandler(auth.updateCredentials));

// Election Agents
router.route('/role-link/:userId').get(validationArr, asyncHandler(auth.generateRoleLink));
router.route('/assign-role/:userId').patch(validationArr, asyncHandler(auth.assignOrRemoveAgentRole));
router
  .route('/election-agent')
  .get(onlyCandidateAccess, asyncHandler(electionAgent.getAgents));
router
  .route('/election-agent/:id')
  .get(validationArr, asyncHandler(electionAgent.getAgentById))
  .put(validationArr, asyncHandler(electionAgent.updateAgent))
  .delete(validationArr, asyncHandler(electionAgent.deleteAgent));

// Complaint
router
  .route('/complaint')
  .post(onlyCandidateAccess, asyncHandler(complaint.createComplaint))
  .get(onlyCandidateAccess, asyncHandler(complaint.getComplaints));
router
  .route('/complaint/:id')
  .get(validationArr, asyncHandler(complaint.getComplaintById))
  .put(validationArr, asyncHandler(complaint.updateComplaintStatus))
  .delete(validationArr, asyncHandler(complaint.deleteComplaint));

// Users
router.route('/user').get(onlyCandidateAccess, asyncHandler(user.getUsers));

// District
router
    .route('/district/names')
    .get(isAuthenticated, asyncHandler(district.getDistrictNames));

// Party
router
    .route('/party/names')
    .get(isAuthenticated, asyncHandler(party.getPartyNames));


// Poling Station Names
router
  .route('/polling-station/names')
  .get(isAuthenticated, asyncHandler(pollingStation.getPollingStationNames));

    export default router;

import express from 'express';
const router = express.Router();

// Controller
import pollingOfficer from '../../controllers/polling-officer/index.js';
import pollingStation from '../../controllers/polling-officer/pollingStationController.js';
import complaint from '../../controllers/polling-officer/complaintController.js';
import voter from '../../controllers/polling-officer/voterController.js';

// // Middlewares
import { isAuthenticated, isPollingOfficer } from '../../middleware/AuthMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';
const onlyPollingOfficerAccess = [isAuthenticated, isPollingOfficer];
import { paramIdChecker } from '../../middleware/BasicMiddleware.js';
const validateMiddleware = [paramIdChecker];
const validationArr = [...onlyPollingOfficerAccess, ...validateMiddleware];
// Auth
router.route('/login').post(asyncHandler(pollingOfficer.login));
router.route('/get-credentials').get(onlyPollingOfficerAccess, asyncHandler(pollingOfficer.getCredentials));
router.route('/forget-password').post(asyncHandler(pollingOfficer.forgetPassword));
router.route('/reset-password/:id/:token').put(asyncHandler(pollingOfficer.resetPassword));
router.route('/change-password').put(onlyPollingOfficerAccess, asyncHandler(pollingOfficer.changePassword));
// router.route('/update-profile').put(onlyPollingOfficerAccess, asyncHandler(pollingOfficer.updateProfile))
// router.route('/update-credentials').put(onlyPollingOfficerAccess, asyncHandler(pollingOfficer.updateCredentials)) //not-compeleted

// Polling Station
router
  .route('/polling-station')
  .get(onlyPollingOfficerAccess, asyncHandler(pollingStation.getPollingStation));
router
  .route('/polling-station/names')
  .get(onlyPollingOfficerAccess, asyncHandler(pollingStation.getPollingStationNames));

// Complaint
router
  .route('/complaint')
  .post(onlyPollingOfficerAccess, asyncHandler(complaint.createComplaint))
  .get(onlyPollingOfficerAccess, asyncHandler(complaint.getComplaints));


// User
router.route('/user').get(validationArr, asyncHandler(pollingOfficer.getUsers));

// Voter
router.route('/voter').get(validationArr, asyncHandler(voter.getVoters));
router
  .route('/voter/:id')
  .get(validationArr, asyncHandler(voter.getSingleVoter))
  .put(validationArr, asyncHandler(voter.updateVoter));

router
  .route('/complaint/:id')
  .get(validationArr, asyncHandler(complaint.getComplaintById))
  .put(validationArr, asyncHandler(complaint.updateComplaintStatus))
  .delete(validationArr, asyncHandler(complaint.deleteComplaint));

export default router;

import express from 'express';
const router = express.Router();

// Controller
import auth from '../../controllers/election-agent/index.js';
import complaint from '../../controllers/election-agent/complaintController.js';
import pollingStation from '../../controllers/election-agent/pollingStationController.js';

// // Middlewares
import { isAuthenticated, isElectionAgent } from '../../middleware/AuthMiddleware.js';
import asyncHandler from '../../utils/asyncHandler.js';
const onlyElectionAgentAccess = [isAuthenticated, isElectionAgent];

// Auth
router.route('/login').post(asyncHandler(auth.login));
router.route('/get-credentials').get(onlyElectionAgentAccess, asyncHandler(auth.getCredentials));
router.route('/forget-password').post(asyncHandler(auth.forgetPassword));
router.route('/reset-password/:id/:token').put(asyncHandler(auth.resetPassword));
router.route('/change-password').put(onlyElectionAgentAccess, asyncHandler(auth.changePassword));
// router.route('/update-profile').put(onlyMerchantEmployeeAccess, asyncHandler(employee.updateProfile))
// router.route('/update-credentials').put(onlyMerchantEmployeeAccess, asyncHandler(employee.updateCredentials)) //not-compeleted

// Polling Station
router
  .route('/polling-station')
  .get(onlyElectionAgentAccess, asyncHandler(pollingStation.getPollingStation));

// Complaint
router
  .route('/complaint')
  .post(onlyElectionAgentAccess, asyncHandler(complaint.createComplaint))
  .get(onlyElectionAgentAccess, asyncHandler(complaint.getComplaints));
router
  .route('/complaint/:id')
  .get(onlyElectionAgentAccess, asyncHandler(complaint.getComplaintById))
  .put(onlyElectionAgentAccess, asyncHandler(complaint.updateComplaintStatus))
  .delete(onlyElectionAgentAccess, asyncHandler(complaint.deleteComplaint));

export default router;

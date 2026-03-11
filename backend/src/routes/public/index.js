import express from 'express';
const router = express.Router();
import asyncHandler from '../../utils/asyncHandler.js';
// Controllers
import user from '../../controllers/user/index.js';

// Auth
router.route('/register-user').patch(asyncHandler(user.registerUser));
router.route('/election-result').get(asyncHandler(user.resultDashboard));
router.route('/district-voters').get(asyncHandler(user.getDistrictVoters));
router.route('/current-election').get(asyncHandler(user.getCurrentElection));
router.route('/party-votes').get(asyncHandler(user.getPartyVotes));


export default router;

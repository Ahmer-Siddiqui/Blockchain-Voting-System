import express from 'express';
const router = express.Router();
import asyncHandler from '../../utils/asyncHandler.js';
// // Controllers
import voter from '../../controllers/voter/index.js';

// // Middlewares
import { checkElectionCompleted } from '../../middleware/BasicMiddleware.js';

// const onlyUserAccess = [isAuthenticated, isUser];

// // Auth
// router.route('/test-vote').post(asyncHandler(voter.testVote));
router.route('/upload-file').post(asyncHandler(voter.uploadAsset));
router.route('/register-voter').post(asyncHandler(voter.registerVoterDevice));
router.route('/vote-casting').post(checkElectionCompleted, asyncHandler(voter.voterVoteCast));
router.route('/cnic-verification').post(asyncHandler(voter.cnicVerification));
router.route('/:cnicNumber/candidate').get(asyncHandler(voter.voterCandidate));

export default router;

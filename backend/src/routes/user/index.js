import express from 'express';
const router = express.Router();
import asyncHandler from '../../utils/asyncHandler.js';
// Controllers
import complaint from '../../controllers/user/complaintController.js';
import party from '../../controllers/user/partyController.js';
import auth from '../../controllers/user/index.js';

// Auth
router.route('/complaint').post(asyncHandler(complaint.createComplaint));
router.route('/party').post(asyncHandler(party.createParty));
router.route('/upload-file').post(asyncHandler(auth.uploadAsset));
export default router;

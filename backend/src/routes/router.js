import express from 'express';
import userRoutes from './user/index.js';
import electionCommissionRoutes from './election-commission/index.js';
import pollingOfficerRoutes from './polling-officer/index.js';
import adminRoutes from './admin/index.js';
import voterRoutes from './voter/index.js';
import candidateRoutes from './candidate/index.js';
import electionAgentRoutes from './election-agent/index.js';
import publicRoutes from './public/index.js';
const router = express.Router();

router.use('/admin', adminRoutes);
router.use('/user', userRoutes);
router.use('/election-commission', electionCommissionRoutes);
router.use('/polling-officer', pollingOfficerRoutes);
router.use('/voter', voterRoutes);
router.use('/candidate', candidateRoutes);
router.use('/election-agent', electionAgentRoutes);
router.use('/', publicRoutes);

export default router;

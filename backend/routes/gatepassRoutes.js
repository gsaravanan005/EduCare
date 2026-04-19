import express from 'express';
import { requestGatePass, updateGatePassStatus, getGatePasses } from '../controllers/gatepassController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getGatePasses);
router.post('/request', protect, requestGatePass);
router.put('/status/:id', protect, authorize('warden', 'admin', 'parent'), updateGatePassStatus);

export default router;

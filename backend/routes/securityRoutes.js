import express from 'express';
import { verifyGatePassQR, getScanHistory } from '../controllers/gatepassController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/verify-qr', protect, authorize('security', 'admin'), verifyGatePassQR);
router.get('/history', protect, authorize('security', 'admin', 'warden'), getScanHistory);

export default router;

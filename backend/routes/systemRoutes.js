import express from 'express';
import { clearScanHistory, resetSystemData, getSettings, updateSettings } from '../controllers/systemController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.delete('/clear-history', protect, authorize('admin', 'security'), clearScanHistory);
router.delete('/reset-system', protect, authorize('admin'), resetSystemData);

router.get('/settings', protect, authorize('admin'), getSettings);
router.post('/settings', protect, authorize('admin'), updateSettings);

export default router;

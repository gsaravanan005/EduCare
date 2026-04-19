import express from 'express';
import { 
  getActiveNotices, 
  getAllNotices, 
  createNotice, 
  updateNotice, 
  deleteNotice 
} from '../controllers/noticeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route for all logged-in users to see sliding ticker notices
router.route('/').get(protect, getActiveNotices);

// Protected Admin routes
router.route('/all').get(protect, authorize('admin'), getAllNotices);

router.route('/')
  .post(protect, authorize('admin'), createNotice);

router.route('/:id')
  .put(protect, authorize('admin'), updateNotice)
  .delete(protect, authorize('admin'), deleteNotice);

export default router;

import express from 'express';
import { createComplaint, getComplaints, updateComplaint } from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .post(protect, upload.single('attachment'), createComplaint)
  .get(protect, getComplaints);

router.route('/:id')
  .put(protect, authorize('warden', 'admin', 'staff'), updateComplaint);

export default router;

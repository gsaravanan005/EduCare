import express from 'express';
import { getUsers, createUser, updateUser, deleteUser, deleteUsersByYear, createUsersBulk } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// All routes here are protected and restricted to Admin
router.route('/')
  .get(protect, authorize('admin', 'warden'), getUsers)
  .post(protect, authorize('admin'), upload.single('profile_image'), createUser);

router.route('/:id')
  .put(protect, authorize('admin'), upload.single('profile_image'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

router.route('/year/:year')
  .delete(protect, authorize('admin'), deleteUsersByYear);

router.route('/bulk')
  .post(protect, authorize('admin'), createUsersBulk);

export default router;

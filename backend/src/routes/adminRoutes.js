import { Router } from 'express';
import {
  getAllUsers,
  updateUserByAdmin,
  getAllEventsAdmin,
  updateEventStatusAdmin,
  deleteEventByAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserByAdmin);
router.get('/events', getAllEventsAdmin);
router.patch('/events/:id/status', updateEventStatusAdmin);
router.delete('/events/:id', deleteEventByAdmin);

export default router;

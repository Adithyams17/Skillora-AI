import { Router } from 'express';
import {
  getOrganizerAnalytics,
  getAdminAnalytics,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);
router.get('/organizer', authorize('organizer', 'admin'), getOrganizerAnalytics);
router.get('/admin', authorize('admin'), getAdminAnalytics);

export default router;

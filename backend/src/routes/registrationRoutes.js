import { Router } from 'express';
import {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/my', getMyRegistrations);
router.post('/:eventId', registerForEvent);
router.delete('/:eventId', cancelRegistration);

export default router;

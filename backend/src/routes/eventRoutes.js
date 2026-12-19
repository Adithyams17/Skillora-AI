import { Router } from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventAttendees,
} from '../controllers/eventController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import Registration from '../models/Registration.js';

const router = Router();

router.get('/meta/stats', async (req, res, next) => {
  try {
    const [totalEvents, totalUsers, totalRegistrations, seatsAgg] = await Promise.all([
      Event.countDocuments({ status: 'published' }),
      User.countDocuments({ isActive: true }),
      Registration.countDocuments({ status: { $in: ['confirmed', 'attended'] } }),
      Event.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: null, totalSeats: { $sum: '$capacity' }, openSeats: { $sum: '$availableSeats' } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalEvents,
        totalUsers,
        totalRegistrations,
        totalCapacity: seatsAgg[0]?.totalSeats || 0,
        openSeats: seatsAgg[0]?.openSeats || 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', optionalAuth, getEvents);
router.get('/:id', optionalAuth, getEventById);
router.get('/:id/attendees', protect, authorize('organizer', 'admin'), getEventAttendees);
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

export default router;

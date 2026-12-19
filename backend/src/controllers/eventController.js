import { z } from 'zod';
import Event, { EVENT_CATEGORIES, EVENT_DIFFICULTIES, EVENT_MODES } from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { emitSeatUpdate } from '../sockets/socketHandler.js';

const eventBodySchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().min(20).max(4000),
  category: z.enum(EVENT_CATEGORIES),
  requiredSkills: z.array(z.string().trim().min(1)).default([]),
  prerequisites: z.array(z.string().trim().min(1)).default([]),
  learningOutcomes: z.array(z.string().trim().min(1)).default([]),
  difficulty: z.enum(EVENT_DIFFICULTIES).default('Intermediate'),
  date: z.coerce.date(),
  startTime: z.string().trim().min(1),
  endTime: z.string().trim().min(1),
  location: z.string().trim().min(2),
  mode: z.enum(EVENT_MODES).default('Online'),
  capacity: z.coerce.number().int().min(1).max(100000),
  registrationDeadline: z.coerce.date(),
  image: z.string().trim().optional().default(''),
  price: z.coerce.number().min(0).default(0),
  featured: z.boolean().optional().default(false),
});

export async function getEvents(req, res, next) {
  try {
    const {
      search,
      category,
      difficulty,
      mode,
      dateFrom,
      dateTo,
      isFree,
      featured,
      organizer,
      status,
      sort = 'date_asc',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    // Public listing defaults to published events; organizers can query their own events
    if (organizer === 'me' && req.user) {
      filter.organizer = req.user._id;
      if (status && status !== 'all') filter.status = status;
    } else if (req.user?.role === 'admin' && status) {
      if (status !== 'all') filter.status = status;
    } else {
      filter.status = 'published';
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { requiredSkills: regex }];
    }

    if (category && category !== 'all') filter.category = category;
    if (difficulty && difficulty !== 'all') filter.difficulty = difficulty;
    if (mode && mode !== 'all') filter.mode = mode;
    if (featured === 'true') filter.featured = true;
    if (isFree === 'true') filter.isFree = true;
    if (isFree === 'false') filter.isFree = false;

    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) filter.date.$lte = new Date(dateTo);
    }

    const sortMap = {
      date_asc: { date: 1 },
      date_desc: { date: -1 },
      popular: { views: -1, date: 1 },
      seats_desc: { availableSeats: -1 },
      newest: { createdAt: -1 },
    };
    const sortQuery = sortMap[sort] || { date: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate('organizer', 'name organization email')
        .sort(sortQuery)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      events,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getEventById(req, res, next) {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name email organization bio'
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user.role === 'admin' ||
        event.organizer?._id?.toString() === req.user._id.toString());

    if (event.status !== 'published' && !isOwnerOrAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Event is not currently published.',
      });
    }

    await Event.updateOne({ _id: event._id }, { $inc: { views: 1 } });

    let isRegistered = false;
    if (req.user) {
      const reg = await Registration.findOne({
        user: req.user._id,
        event: event._id,
        status: { $in: ['confirmed', 'attended'] },
      });
      isRegistered = Boolean(reg);

      // Record recently viewed event (keep last 6)
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { recentlyViewedEvents: event._id },
      });
      await User.findByIdAndUpdate(req.user._id, {
        $push: {
          recentlyViewedEvents: {
            $each: [event._id],
            $position: 0,
            $slice: 6,
          },
        },
      });
    }

    res.status(200).json({
      success: true,
      event,
      isRegistered,
    });
  } catch (error) {
    next(error);
  }
}

export async function createEvent(req, res, next) {
  try {
    const data = eventBodySchema.parse(req.body);

    const event = await Event.create({
      ...data,
      organizer: req.user._id,
      availableSeats: data.capacity,
      status: 'published',
    });

    const populated = await event.populate('organizer', 'name email organization');

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const existing = await Event.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const isOwner = existing.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this event.',
      });
    }

    const parsed = eventBodySchema.partial().parse(req.body);

    if (parsed.capacity !== undefined) {
      const bookedCount = await Registration.countDocuments({
        event: existing._id,
        status: { $in: ['confirmed', 'attended'] },
      });
      if (parsed.capacity < bookedCount) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce capacity below current confirmed registrations (${bookedCount}).`,
        });
      }
      parsed.availableSeats = parsed.capacity - bookedCount;
    }

    Object.assign(existing, parsed);
    await existing.save();

    emitSeatUpdate({
      eventId: existing._id,
      title: existing.title,
      availableSeats: existing.availableSeats,
      capacity: existing.capacity,
      action: 'updated',
    });

    const populated = await existing.populate('organizer', 'name email organization');

    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const existing = await Event.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const isOwner = existing.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this event.',
      });
    }

    await Registration.deleteMany({ event: existing._id });
    await Event.deleteOne({ _id: existing._id });

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

export async function getEventAttendees(req, res, next) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this event.',
      });
    }

    const registrations = await Registration.find({
      event: event._id,
      status: { $in: ['confirmed', 'attended'] },
    })
      .populate('user', 'name email experienceLevel careerGoal skills')
      .sort({ registrationDate: -1 });

    res.status(200).json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        capacity: event.capacity,
        availableSeats: event.availableSeats,
      },
      attendees: registrations,
    });
  } catch (error) {
    next(error);
  }
}

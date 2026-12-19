import { z } from 'zod';
import User from '../models/User.js';
import Event, { EVENT_STATUSES } from '../models/Event.js';
import Registration from '../models/Registration.js';

const updateUserSchema = z.object({
  role: z.enum(['attendee', 'organizer', 'admin']).optional(),
  isActive: z.boolean().optional(),
});

const updateEventStatusSchema = z.object({
  status: z.enum(EVENT_STATUSES),
});

export async function getAllUsers(req, res, next) {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { organization: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      users,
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

export async function updateUserByAdmin(req, res, next) {
  try {
    const parsed = updateUserSchema.parse(req.body);
    const targetId = req.params.id;

    if (targetId === req.user._id.toString()) {
      if (parsed.isActive === false || (parsed.role && parsed.role !== 'admin')) {
        return res.status(400).json({
          success: false,
          message: 'Administrators cannot deactivate or demote their own account.',
        });
      }
    }

    const updated = await User.findByIdAndUpdate(
      targetId,
      { $set: parsed },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllEventsAdmin(req, res, next) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { category: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate('organizer', 'name email organization')
        .sort({ createdAt: -1 })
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

export async function updateEventStatusAdmin(req, res, next) {
  try {
    const { status } = updateEventStatusSchema.parse(req.body);
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    ).populate('organizer', 'name email organization');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Event status updated to ${status}.`,
      event,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEventByAdmin(req, res, next) {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    await Registration.deleteMany({ event: event._id });
    await Event.deleteOne({ _id: event._id });

    res.status(200).json({
      success: true,
      message: 'Event and associated registrations removed.',
    });
  } catch (error) {
    next(error);
  }
}

import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import SkillProfile from '../models/SkillProfile.js';
import { emitSeatUpdate } from '../sockets/socketHandler.js';

export async function registerForEvent(req, res, next) {
  try {
    const { eventId } = req.params;
    const now = new Date();

    const existingActive = await Registration.findOne({
      user: req.user._id,
      event: eventId,
      status: { $in: ['confirmed', 'attended'] },
    });

    if (existingActive) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
      });
    }

    // Atomic conditional decrement to prevent race-condition overbooking
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'published',
        availableSeats: { $gt: 0 },
        registrationDeadline: { $gte: now },
      },
      {
        $inc: { availableSeats: -1 },
      },
      { new: true }
    );

    if (!updatedEvent) {
      const eventCheck = await Event.findById(eventId);
      if (!eventCheck) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }
      if (eventCheck.status !== 'published') {
        return res.status(400).json({
          success: false,
          message: 'Registration is closed because this event is not published.',
        });
      }
      if (new Date(eventCheck.registrationDeadline) < now) {
        return res.status(400).json({
          success: false,
          message: 'The registration deadline for this event has passed.',
        });
      }
      return res.status(409).json({
        success: false,
        message: 'Sorry, this event is already at full capacity.',
      });
    }

    let registration;
    try {
      registration = await Registration.create({
        user: req.user._id,
        event: eventId,
        status: 'confirmed',
        registrationDate: now,
      });
    } catch (err) {
      // Compensating rollback if concurrent duplicate registration hit unique index
      await Event.updateOne({ _id: eventId }, { $inc: { availableSeats: 1 } });
      if (err.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'You are already registered for this event.',
        });
      }
      throw err;
    }

    await Event.updateOne(
      { _id: eventId },
      { $addToSet: { registrations: registration._id } }
    );

    // Invalidate recommendation cache since user's registered events changed
    await SkillProfile.updateOne(
      { user: req.user._id },
      { $set: { 'cachedRecommendations.profileHash': '' } }
    );

    emitSeatUpdate({
      eventId: updatedEvent._id,
      title: updatedEvent.title,
      availableSeats: updatedEvent.availableSeats,
      capacity: updatedEvent.capacity,
      action: 'registered',
    });

    const populated = await registration.populate({
      path: 'event',
      populate: { path: 'organizer', select: 'name organization' },
    });

    res.status(201).json({
      success: true,
      message: 'Successfully registered for the event!',
      registration: populated,
      availableSeats: updatedEvent.availableSeats,
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelRegistration(req, res, next) {
  try {
    const { eventId } = req.params;

    const cancelled = await Registration.findOneAndUpdate(
      {
        user: req.user._id,
        event: eventId,
        status: 'confirmed',
      },
      {
        $set: { status: 'cancelled' },
      },
      { new: true }
    );

    if (!cancelled) {
      return res.status(404).json({
        success: false,
        message: 'Active registration not found for this event.',
      });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      eventId,
      {
        $inc: { availableSeats: 1 },
        $pull: { registrations: cancelled._id },
      },
      { new: true }
    );

    await SkillProfile.updateOne(
      { user: req.user._id },
      { $set: { 'cachedRecommendations.profileHash': '' } }
    );

    if (updatedEvent) {
      // Guard against exceeding capacity in edge cases
      if (updatedEvent.availableSeats > updatedEvent.capacity) {
        updatedEvent.availableSeats = updatedEvent.capacity;
        await updatedEvent.save();
      }
      emitSeatUpdate({
        eventId: updatedEvent._id,
        title: updatedEvent.title,
        availableSeats: updatedEvent.availableSeats,
        capacity: updatedEvent.capacity,
        action: 'cancelled',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully.',
      availableSeats: updatedEvent?.availableSeats,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await Registration.find({
      user: req.user._id,
    })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name organization email' },
      })
      .sort({ registrationDate: -1 });

    res.status(200).json({
      success: true,
      registrations,
    });
  } catch (error) {
    next(error);
  }
}

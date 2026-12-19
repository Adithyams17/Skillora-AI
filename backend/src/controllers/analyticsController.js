import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';

export async function getOrganizerAnalytics(req, res, next) {
  try {
    const matchFilter = req.user.role === 'admin' ? {} : { organizer: req.user._id };
    const events = await Event.find(matchFilter).sort({ date: 1 }).lean();
    const eventIds = events.map((e) => e._id);

    const registrations = await Registration.find({
      event: { $in: eventIds },
      status: { $in: ['confirmed', 'attended'] },
    }).lean();

    const totalEvents = events.length;
    const totalRegistrations = registrations.length;
    const uniqueAttendees = new Set(registrations.map((r) => r.user.toString())).size;
    const totalCapacity = events.reduce((sum, e) => sum + (e.capacity || 0), 0);
    const totalBooked = events.reduce(
      (sum, e) => sum + Math.max(0, (e.capacity || 0) - (e.availableSeats || 0)),
      0
    );
    const avgSeatUtilization =
      totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

    const eventPerformance = events.map((e) => {
      const booked = Math.max(0, (e.capacity || 0) - (e.availableSeats || 0));
      const utilization = e.capacity > 0 ? Math.round((booked / e.capacity) * 100) : 0;
      return {
        _id: e._id,
        title: e.title.length > 26 ? `${e.title.slice(0, 24)}…` : e.title,
        fullTitle: e.title,
        category: e.category,
        capacity: e.capacity,
        booked,
        availableSeats: e.availableSeats,
        utilization,
        views: e.views || 0,
        status: e.status,
        date: e.date,
      };
    });

    const categoryMap = {};
    for (const e of events) {
      const booked = Math.max(0, (e.capacity || 0) - (e.availableSeats || 0));
      if (!categoryMap[e.category]) {
        categoryMap[e.category] = { category: e.category, events: 0, registrations: 0 };
      }
      categoryMap[e.category].events += 1;
      categoryMap[e.category].registrations += booked;
    }

    const trendMap = {};
    for (const r of registrations) {
      const day = new Date(r.registrationDate || r.createdAt).toISOString().slice(0, 10);
      trendMap[day] = (trendMap[day] || 0) + 1;
    }
    const registrationTrends = Object.entries(trendMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date, registrations: count }));

    res.status(200).json({
      success: true,
      summary: {
        totalEvents,
        totalRegistrations,
        totalAttendees: uniqueAttendees,
        avgSeatUtilization,
        totalCapacity,
        totalBooked,
      },
      eventPerformance,
      categoryBreakdown: Object.values(categoryMap),
      registrationTrends,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminAnalytics(req, res, next) {
  try {
    const [
      totalUsers,
      totalAttendees,
      totalOrganizers,
      totalEvents,
      publishedEvents,
      pendingEvents,
      totalRegistrations,
      events,
      recentRegistrations,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'attendee' }),
      User.countDocuments({ role: 'organizer' }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'published' }),
      Event.countDocuments({ status: 'pending' }),
      Registration.countDocuments({ status: { $in: ['confirmed', 'attended'] } }),
      Event.find().select('category capacity availableSeats status').lean(),
      Registration.find({ status: { $in: ['confirmed', 'attended'] } })
        .sort({ registrationDate: -1 })
        .limit(100)
        .select('registrationDate createdAt')
        .lean(),
    ]);

    const categoryMap = {};
    for (const e of events) {
      const booked = Math.max(0, (e.capacity || 0) - (e.availableSeats || 0));
      if (!categoryMap[e.category]) {
        categoryMap[e.category] = { category: e.category, events: 0, registrations: 0 };
      }
      categoryMap[e.category].events += 1;
      categoryMap[e.category].registrations += booked;
    }

    const trendMap = {};
    for (const r of recentRegistrations) {
      const day = new Date(r.registrationDate || r.createdAt).toISOString().slice(0, 10);
      trendMap[day] = (trendMap[day] || 0) + 1;
    }
    const registrationTrends = Object.entries(trendMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, count]) => ({ date, registrations: count }));

    res.status(200).json({
      success: true,
      summary: {
        totalUsers,
        totalAttendees,
        totalOrganizers,
        totalEvents,
        publishedEvents,
        pendingEvents,
        totalRegistrations,
      },
      categoryBreakdown: Object.values(categoryMap).sort(
        (a, b) => b.registrations - a.registrations
      ),
      registrationTrends,
    });
  } catch (error) {
    next(error);
  }
}

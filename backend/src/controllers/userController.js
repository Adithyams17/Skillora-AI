import { z } from 'zod';
import User from '../models/User.js';
import Registration from '../models/Registration.js';
import SkillProfile from '../models/SkillProfile.js';

const skillSchema = z.union([
  z.string().trim().min(1),
  z.object({
    name: z.string().trim().min(1),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']).default('Intermediate'),
  }),
]);

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  skills: z.array(skillSchema).max(30).optional(),
  interests: z.array(z.string().trim().min(1)).max(20).optional(),
  preferredTechnologies: z.array(z.string().trim().min(1)).max(20).optional(),
  experienceLevel: z.enum(['Student', 'Beginner', 'Intermediate', 'Senior', 'Lead']).optional(),
  yearsOfExperience: z.coerce.number().min(0).max(50).optional(),
  careerGoal: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(500).optional(),
  organization: z.string().trim().max(120).optional(),
  profileImage: z.string().trim().max(500).optional(),
});

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('recentlyViewedEvents', 'title category date mode availableSeats capacity image price isFree');

    const [registrations, skillProfile] = await Promise.all([
      Registration.find({ user: req.user._id, status: { $in: ['confirmed', 'attended'] } })
        .populate('event', 'title category date startTime endTime mode location availableSeats capacity price isFree image')
        .sort({ registrationDate: -1 }),
      SkillProfile.findOne({ user: req.user._id }),
    ]);

    const now = new Date();
    const upcomingRegistrations = registrations.filter(
      (r) => r.event && new Date(r.event.date) >= now
    );

    const roadmapProgress = skillProfile?.progress?.percentage || 0;

    res.status(200).json({
      success: true,
      user,
      skillProfile,
      stats: {
        totalRegisteredEvents: registrations.length,
        upcomingEventsCount: upcomingRegistrations.length,
        skillsIdentified: user.skills?.length || 0,
        learningProgress: roadmapProgress,
      },
      upcomingEvents: upcomingRegistrations.slice(0, 5),
      recentlyViewedEvents: user.recentlyViewedEvents || [],
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const parsed = updateProfileSchema.parse(req.body);
    const updateData = { ...parsed };

    if (parsed.skills) {
      updateData.skills = parsed.skills.map((s) =>
        typeof s === 'string' ? { name: s, level: 'Intermediate' } : s
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    // Invalidate recommendation cache so future recommendations reflect updated skills/goals
    await SkillProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          'cachedRecommendations.profileHash': '',
          ...(parsed.careerGoal ? { careerGoal: parsed.careerGoal } : {}),
        },
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
}

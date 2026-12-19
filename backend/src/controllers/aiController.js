import { z } from 'zod';
import SkillProfile from '../models/SkillProfile.js';
import { getPersonalizedRecommendations } from '../services/recommendationService.js';
import {
  runSkillGapAnalysis,
  generateCareerRoadmap,
  ROLE_BENCHMARKS,
} from '../services/skillAnalysisService.js';

const skillInputSchema = z.union([
  z.string().trim().min(1),
  z.object({
    name: z.string().trim().min(1),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']).default('Intermediate'),
    proficiency: z.coerce.number().min(0).max(100).optional(),
  }),
]);

const skillGapSchema = z.object({
  currentSkills: z.array(skillInputSchema).optional().default([]),
  targetRole: z.string().trim().min(2, 'Target role is required').max(100),
  careerGoal: z.string().trim().max(200).optional(),
  yearsOfExperience: z.coerce.number().min(0).max(50).optional().default(0),
});

const roadmapSchema = z.object({
  currentExperience: z.string().trim().max(60).optional(),
  existingSkills: z.array(skillInputSchema).optional().default([]),
  targetRole: z.string().trim().min(2, 'Target role is required').max(100),
  weeklyHours: z.coerce.number().min(1).max(80).default(10),
  careerObjectives: z.string().trim().max(400).optional(),
});

const checklistToggleSchema = z.object({
  phaseNumber: z.coerce.number().int().min(1).max(5),
  itemId: z.string().trim().min(1),
  completed: z.boolean(),
});

export async function getRecommendations(req, res, next) {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const result = await getPersonalizedRecommendations(req.user, { forceRefresh });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function analyzeSkillGap(req, res, next) {
  try {
    const payload = skillGapSchema.parse(req.body);
    const profile = await runSkillGapAnalysis(req.user, payload);
    res.status(200).json({
      success: true,
      message: 'Skill gap analysis completed.',
      analysis: profile.analysis,
      skillProfile: profile,
      availableRoles: Object.keys(ROLE_BENCHMARKS),
    });
  } catch (error) {
    next(error);
  }
}

export async function createCareerRoadmap(req, res, next) {
  try {
    const payload = roadmapSchema.parse(req.body);
    const profile = await generateCareerRoadmap(req.user, payload);
    res.status(200).json({
      success: true,
      message: 'Personalized career roadmap generated.',
      roadmap: profile.roadmap,
      progress: profile.progress,
      skillProfile: profile,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSkillProfile(req, res, next) {
  try {
    const profile = await SkillProfile.findOne({ user: req.user._id });
    res.status(200).json({
      success: true,
      skillProfile: profile,
      availableRoles: Object.keys(ROLE_BENCHMARKS),
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleRoadmapChecklist(req, res, next) {
  try {
    const { phaseNumber, itemId, completed } = checklistToggleSchema.parse(req.body);
    const profile = await SkillProfile.findOne({ user: req.user._id });

    if (!profile || !profile.roadmap?.phases?.length) {
      return res.status(404).json({
        success: false,
        message: 'No career roadmap found. Generate a roadmap first.',
      });
    }

    const phase = profile.roadmap.phases.find((p) => p.phaseNumber === phaseNumber);
    if (!phase) {
      return res.status(404).json({ success: false, message: 'Roadmap phase not found.' });
    }

    const item = phase.checklist.find((c) => c.id === itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Checklist item not found.' });
    }

    item.completed = completed;

    let completedTasks = 0;
    let totalTasks = 0;
    for (const p of profile.roadmap.phases) {
      for (const c of p.checklist) {
        totalTasks += 1;
        if (c.completed) completedTasks += 1;
      }
    }

    profile.progress = {
      completedTasks,
      totalTasks,
      percentage: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };

    await profile.save();

    res.status(200).json({
      success: true,
      roadmap: profile.roadmap,
      progress: profile.progress,
    });
  } catch (error) {
    next(error);
  }
}

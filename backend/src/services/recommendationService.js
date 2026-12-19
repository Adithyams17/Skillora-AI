import crypto from 'crypto';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import SkillProfile from '../models/SkillProfile.js';
import { generateStructuredJSON, isGeminiConfigured } from './geminiService.js';

const EXPERIENCE_TO_DIFFICULTY = {
  Student: ['Beginner'],
  Beginner: ['Beginner', 'Intermediate'],
  Intermediate: ['Intermediate', 'Advanced'],
  Senior: ['Advanced', 'Intermediate'],
  Lead: ['Advanced'],
};

function normalizeTokens(arr = []) {
  return arr
    .map((item) => (typeof item === 'string' ? item : item?.name || ''))
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function scoreEventForUser(event, user, pastCategories) {
  const userSkills = normalizeTokens(user.skills);
  const userTechs = normalizeTokens(user.preferredTechnologies);
  const userInterests = normalizeTokens(user.interests);
  const careerTokens = (user.careerGoal || '')
    .toLowerCase()
    .split(/[\s,/&-]+/)
    .filter((w) => w.length > 2);

  const combinedUserTerms = new Set([...userSkills, ...userTechs, ...userInterests, ...careerTokens]);

  const eventSkills = (event.requiredSkills || []).map((s) => s.toLowerCase());
  const eventCategory = (event.category || '').toLowerCase();
  const eventText = `${event.title} ${event.description}`.toLowerCase();

  const matchedSkills = [];
  let skillPoints = 0;

  for (const reqSkill of event.requiredSkills || []) {
    const lower = reqSkill.toLowerCase();
    const directMatch =
      userSkills.some((u) => u.includes(lower) || lower.includes(u)) ||
      userTechs.some((u) => u.includes(lower) || lower.includes(u));
    const interestMatch = userInterests.some((u) => u.includes(lower) || lower.includes(u));

    if (directMatch) {
      skillPoints += 18;
      matchedSkills.push(reqSkill);
    } else if (interestMatch) {
      skillPoints += 12;
      matchedSkills.push(reqSkill);
    }
  }

  let careerPoints = 0;
  for (const term of combinedUserTerms) {
    if (eventCategory.includes(term) || term.includes(eventCategory)) {
      careerPoints += 14;
    } else if (eventText.includes(term)) {
      careerPoints += 6;
    }
  }
  careerPoints = Math.min(careerPoints, 32);

  const preferredDifficulties = EXPERIENCE_TO_DIFFICULTY[user.experienceLevel] || ['Intermediate'];
  let difficultyPoints = 8;
  if (preferredDifficulties[0] === event.difficulty) {
    difficultyPoints = 18;
  } else if (preferredDifficulties.includes(event.difficulty)) {
    difficultyPoints = 13;
  }

  const pastBoost = pastCategories.has(event.category) ? 8 : 0;
  const baseScore = 42;
  const rawScore = baseScore + Math.min(skillPoints, 36) + careerPoints + difficultyPoints + pastBoost;
  const matchPercentage = Math.max(45, Math.min(98, Math.round(rawScore * 0.85)));

  const relevantSkills =
    matchedSkills.length > 0 ? matchedSkills : (event.requiredSkills || []).slice(0, 4);

  return {
    event,
    matchPercentage,
    relevantSkills,
    matchedCount: matchedSkills.length,
  };
}

function buildDeterministicExplanation(scored, user) {
  const { event, relevantSkills, matchedCount } = scored;
  const goal = user.careerGoal ? `your ${user.careerGoal} career path` : 'your technical growth';
  const skillText =
    relevantSkills.length > 0 ? relevantSkills.slice(0, 3).join(', ') : event.category;

  const reason =
    matchedCount > 0
      ? `Matches your background in ${skillText} and aligns with ${goal} at the ${event.difficulty} level.`
      : `High-value ${event.category} session covering ${skillText} that directly supports ${goal}.`;

  const learningOutcomes =
    event.learningOutcomes?.length > 0
      ? event.learningOutcomes.slice(0, 3)
      : [
          `Apply ${skillText} concepts in practical scenarios`,
          `Strengthen ${event.category} fundamentals and best practices`,
          `Build portfolio-ready patterns for ${user.careerGoal || 'modern engineering roles'}`,
        ];

  const careerValue = `Expands your readiness in ${event.category} and bridges practical gaps toward ${
    user.careerGoal || 'senior technical roles'
  }.`;

  return {
    reason,
    learningOutcomes,
    careerValue,
  };
}

export async function getPersonalizedRecommendations(user, { forceRefresh = false } = {}) {
  const now = new Date();

  const activeRegistrations = await Registration.find({
    user: user._id,
    status: { $in: ['confirmed', 'attended'] },
  }).populate('event', 'category');

  const registeredEventIds = new Set(
    activeRegistrations.map((r) => r.event?._id?.toString()).filter(Boolean)
  );
  const pastCategories = new Set(
    activeRegistrations.map((r) => r.event?.category).filter(Boolean)
  );

  // Query only real, published, open, non-full events
  const eligibleEvents = await Event.find({
    status: 'published',
    availableSeats: { $gt: 0 },
    registrationDeadline: { $gte: now },
    _id: { $nin: Array.from(registeredEventIds) },
  })
    .populate('organizer', 'name organization')
    .sort({ date: 1 })
    .lean();

  if (eligibleEvents.length === 0) {
    return {
      recommendations: [],
      aiPowered: false,
      disclaimer:
        'Recommendations are matched exclusively against currently open events in Skillora AI.',
    };
  }

  const scored = eligibleEvents
    .map((event) => scoreEventForUser(event, user, pastCategories))
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 6);

  const profileSignature = JSON.stringify({
    skills: user.skills,
    interests: user.interests,
    tech: user.preferredTechnologies,
    exp: user.experienceLevel,
    goal: user.careerGoal,
    topIds: scored.map((s) => `${s.event._id}:${s.event.availableSeats}`),
  });
  const profileHash = crypto.createHash('sha256').update(profileSignature).digest('hex');

  const existingProfile = await SkillProfile.findOne({ user: user._id });
  const cacheAgeMs = existingProfile?.cachedRecommendations?.generatedAt
    ? Date.now() - new Date(existingProfile.cachedRecommendations.generatedAt).getTime()
    : Infinity;

  if (
    !forceRefresh &&
    existingProfile?.cachedRecommendations?.profileHash === profileHash &&
    cacheAgeMs < 15 * 60 * 1000 &&
    existingProfile.cachedRecommendations.items?.length > 0
  ) {
    return {
      recommendations: existingProfile.cachedRecommendations.items,
      aiPowered: isGeminiConfigured(),
      cached: true,
      disclaimer:
        'AI recommendations provide personalized guidance based on your Skillora profile and live event catalog.',
    };
  }

  let aiInsightsById = {};
  let aiPowered = false;

  if (isGeminiConfigured()) {
    const prompt = `You are Skillora AI, an expert tech career advisor.
Given the user profile and the exact list of REAL available events from our database below, generate personalized explanations for why each event fits the user.
CRITICAL RULE: Only reference the exact eventId values provided below. Never invent or rename events.

User Profile:
- Experience Level: ${user.experienceLevel || 'Intermediate'}
- Career Goal: ${user.careerGoal || 'Software & AI Engineering'}
- Skills: ${(user.skills || []).map((s) => `${s.name} (${s.level})`).join(', ') || 'General programming'}
- Interests: ${(user.interests || []).join(', ') || 'Modern technology'}
- Preferred Technologies: ${(user.preferredTechnologies || []).join(', ') || 'Not specified'}

Real Database Events:
${JSON.stringify(
  scored.map((s) => ({
    eventId: s.event._id.toString(),
    title: s.event.title,
    category: s.event.category,
    difficulty: s.event.difficulty,
    requiredSkills: s.event.requiredSkills,
    matchPercentage: s.matchPercentage,
  })),
  null,
  2
)}

Return valid JSON in this exact format:
{
  "insights": [
    {
      "eventId": "exact id from input",
      "reason": "1-2 concise sentences tailored to user",
      "learningOutcomes": ["outcome 1", "outcome 2", "outcome 3"],
      "careerValue": "1 concise sentence explaining career impact"
    }
  ]
}`;

    const aiResult = await generateStructuredJSON(prompt);
    if (aiResult?.insights && Array.isArray(aiResult.insights)) {
      for (const item of aiResult.insights) {
        if (item?.eventId) {
          aiInsightsById[item.eventId] = item;
        }
      }
      aiPowered = Object.keys(aiInsightsById).length > 0;
    }
  }

  const recommendations = scored.map((item) => {
    const idStr = item.event._id.toString();
    const fallback = buildDeterministicExplanation(item, user);
    const aiItem = aiInsightsById[idStr];

    return {
      eventId: idStr,
      eventName: item.event.title,
      matchPercentage: item.matchPercentage,
      reason: aiItem?.reason || fallback.reason,
      relevantSkills: item.relevantSkills,
      learningOutcomes:
        Array.isArray(aiItem?.learningOutcomes) && aiItem.learningOutcomes.length > 0
          ? aiItem.learningOutcomes.slice(0, 4)
          : fallback.learningOutcomes,
      careerValue: aiItem?.careerValue || fallback.careerValue,
      event: item.event,
    };
  });

  await SkillProfile.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        cachedRecommendations: {
          items: recommendations,
          profileHash,
          generatedAt: new Date(),
        },
      },
    },
    { upsert: true, new: true }
  );

  return {
    recommendations,
    aiPowered,
    cached: false,
    disclaimer:
      'AI recommendations provide personalized guidance based on your Skillora profile and live event catalog.',
  };
}

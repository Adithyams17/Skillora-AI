import Event from '../models/Event.js';
import SkillProfile from '../models/SkillProfile.js';
import { generateStructuredJSON, isGeminiConfigured } from './geminiService.js';

export const ROLE_BENCHMARKS = {
  'Full Stack Developer': [
    { name: 'JavaScript / TypeScript', target: 90, priority: 'High', category: 'Web Development' },
    { name: 'React.js & State Management', target: 85, priority: 'High', category: 'Web Development' },
    { name: 'Node.js & Express.js', target: 85, priority: 'High', category: 'Web Development' },
    { name: 'MongoDB / SQL Databases', target: 80, priority: 'High', category: 'Programming' },
    { name: 'REST APIs & Authentication', target: 85, priority: 'Medium', category: 'Web Development' },
    { name: 'Docker & CI/CD', target: 70, priority: 'Medium', category: 'DevOps' },
    { name: 'Automated Testing', target: 75, priority: 'Medium', category: 'Programming' },
  ],
  'AI Engineer': [
    { name: 'Python', target: 90, priority: 'High', category: 'Artificial Intelligence' },
    { name: 'LLM & Prompt Engineering', target: 85, priority: 'High', category: 'Artificial Intelligence' },
    { name: 'RAG & Vector Databases', target: 85, priority: 'High', category: 'Artificial Intelligence' },
    { name: 'PyTorch / Deep Learning', target: 80, priority: 'High', category: 'Machine Learning' },
    { name: 'API Integration & Agents', target: 80, priority: 'Medium', category: 'Artificial Intelligence' },
    { name: 'MLOps & Evaluation', target: 75, priority: 'Medium', category: 'DevOps' },
    { name: 'Cloud Deployment', target: 70, priority: 'Low', category: 'Cloud Computing' },
  ],
  'Data Scientist': [
    { name: 'Python', target: 90, priority: 'High', category: 'Data Science' },
    { name: 'Statistics & Probability', target: 85, priority: 'High', category: 'Data Science' },
    { name: 'Pandas & Data Wrangling', target: 85, priority: 'High', category: 'Data Science' },
    { name: 'Scikit-Learn & Modeling', target: 85, priority: 'High', category: 'Machine Learning' },
    { name: 'SQL & Data Warehousing', target: 80, priority: 'Medium', category: 'Data Science' },
    { name: 'Data Visualization', target: 75, priority: 'Medium', category: 'Data Science' },
    { name: 'Deep Learning', target: 70, priority: 'Low', category: 'Machine Learning' },
  ],
  'Backend Developer': [
    { name: 'Node.js / Python / Go', target: 90, priority: 'High', category: 'Programming' },
    { name: 'Databases & Indexing', target: 85, priority: 'High', category: 'Programming' },
    { name: 'API Design & Security', target: 85, priority: 'High', category: 'Web Development' },
    { name: 'Caching & Queues (Redis)', target: 80, priority: 'Medium', category: 'DevOps' },
    { name: 'System Design & Scaling', target: 80, priority: 'High', category: 'Cloud Computing' },
    { name: 'Docker & Kubernetes', target: 75, priority: 'Medium', category: 'DevOps' },
    { name: 'Automated Testing', target: 75, priority: 'Medium', category: 'Programming' },
  ],
  'Frontend Developer': [
    { name: 'HTML5, CSS3 & Tailwind', target: 90, priority: 'High', category: 'Web Development' },
    { name: 'JavaScript / TypeScript', target: 90, priority: 'High', category: 'Web Development' },
    { name: 'React.js / Next.js', target: 90, priority: 'High', category: 'Web Development' },
    { name: 'Web Performance & Accessibility', target: 80, priority: 'Medium', category: 'Web Development' },
    { name: 'State Management & APIs', target: 80, priority: 'High', category: 'Web Development' },
    { name: 'UI Testing (Vitest/Playwright)', target: 70, priority: 'Medium', category: 'Programming' },
  ],
  'Cloud Engineer': [
    { name: 'AWS / GCP / Azure Core', target: 90, priority: 'High', category: 'Cloud Computing' },
    { name: 'Linux & Networking', target: 85, priority: 'High', category: 'Cloud Computing' },
    { name: 'Terraform / IaC', target: 85, priority: 'High', category: 'DevOps' },
    { name: 'Docker & Kubernetes', target: 85, priority: 'High', category: 'DevOps' },
    { name: 'CI/CD Pipelines', target: 80, priority: 'Medium', category: 'DevOps' },
    { name: 'Cloud Security & IAM', target: 80, priority: 'High', category: 'Cybersecurity' },
  ],
  'Cybersecurity Analyst': [
    { name: 'Network Security & Protocols', target: 90, priority: 'High', category: 'Cybersecurity' },
    { name: 'SIEM & Threat Detection', target: 85, priority: 'High', category: 'Cybersecurity' },
    { name: 'OWASP & App Security', target: 85, priority: 'High', category: 'Cybersecurity' },
    { name: 'Linux & Scripting (Python/Bash)', target: 80, priority: 'Medium', category: 'Programming' },
    { name: 'Incident Response', target: 80, priority: 'Medium', category: 'Cybersecurity' },
    { name: 'Cloud Security', target: 75, priority: 'Medium', category: 'Cloud Computing' },
  ],
};

const LEVEL_TO_SCORE = {
  Beginner: 35,
  Intermediate: 65,
  Advanced: 85,
  Expert: 95,
};

function normalizeUserSkills(skills = []) {
  return skills
    .map((s) => {
      if (typeof s === 'string') {
        return { name: s.trim(), level: 'Intermediate', proficiency: 65 };
      }
      const level = s.level || 'Intermediate';
      const proficiency =
        typeof s.proficiency === 'number' ? s.proficiency : LEVEL_TO_SCORE[level] || 60;
      return { name: (s.name || '').trim(), level, proficiency };
    })
    .filter((s) => s.name);
}

function getBenchmarkForRole(targetRole) {
  const exact = ROLE_BENCHMARKS[targetRole];
  if (exact) return exact;
  const lower = (targetRole || '').toLowerCase();
  const matchedKey = Object.keys(ROLE_BENCHMARKS).find(
    (k) => k.toLowerCase().includes(lower) || lower.includes(k.toLowerCase())
  );
  return matchedKey ? ROLE_BENCHMARKS[matchedKey] : ROLE_BENCHMARKS['Full Stack Developer'];
}

function matchSkillProficiency(benchmarkName, userSkills) {
  const bTokens = benchmarkName
    .toLowerCase()
    .split(/[\s/,&()-]+/)
    .filter((t) => t.length > 1);

  let best = null;
  for (const us of userSkills) {
    const uLower = us.name.toLowerCase();
    if (
      bTokens.some((tok) => uLower === tok || uLower.includes(tok) || tok.includes(uLower)) ||
      benchmarkName.toLowerCase().includes(uLower)
    ) {
      if (!best || us.proficiency > best.proficiency) {
        best = us;
      }
    }
  }
  return best;
}

export async function runSkillGapAnalysis(user, payload) {
  const targetRole = payload.targetRole?.trim() || user.careerGoal || 'Full Stack Developer';
  const yearsOfExperience =
    payload.yearsOfExperience !== undefined
      ? Number(payload.yearsOfExperience)
      : user.yearsOfExperience || 0;
  const careerGoal = payload.careerGoal?.trim() || user.careerGoal || targetRole;
  const currentSkills = normalizeUserSkills(
    payload.currentSkills?.length ? payload.currentSkills : user.skills
  );

  const benchmarks = getBenchmarkForRole(targetRole);
  const existingSkills = [];
  const missingSkills = [];
  const skillsToImprove = [];
  const radarComparison = [];

  for (const bench of benchmarks) {
    const matched = matchSkillProficiency(bench.name, currentSkills);
    const currentScore = matched ? matched.proficiency : 0;

    radarComparison.push({
      skill: bench.name.split(' / ')[0].split(' (')[0],
      current: currentScore,
      target: bench.target,
    });

    if (!matched) {
      missingSkills.push({
        name: bench.name,
        priority: bench.priority,
        targetLevel: bench.target,
        category: bench.category,
        reason: `Core requirement for ${targetRole} roles that is not yet in your skill profile.`,
      });
    } else if (currentScore < bench.target - 10) {
      skillsToImprove.push({
        name: bench.name,
        matchedWith: matched.name,
        currentScore,
        targetScore: bench.target,
        gap: bench.target - currentScore,
        priority: bench.priority,
      });
      existingSkills.push({
        name: matched.name,
        level: matched.level,
        proficiency: currentScore,
      });
    } else {
      existingSkills.push({
        name: matched.name,
        level: matched.level,
        proficiency: currentScore,
      });
    }
  }

  // Include user skills outside benchmark so none are lost
  for (const us of currentSkills) {
    if (!existingSkills.some((e) => e.name.toLowerCase() === us.name.toLowerCase())) {
      existingSkills.push(us);
    }
  }

  const gapCount = missingSkills.length + skillsToImprove.length;
  const estimatedWeeks = Math.max(4, missingSkills.length * 3 + skillsToImprove.length * 2);
  let estimatedTimeline = `${estimatedWeeks}–${estimatedWeeks + 4} weeks (at ~8–10 hrs/week)`;

  let learningPriorities = [
    ...missingSkills.filter((s) => s.priority === 'High').map((s) => ({
      skill: s.name,
      priority: 'High',
      action: `Build foundational mastery in ${s.name} through hands-on workshops and a mini-project.`,
    })),
    ...skillsToImprove.map((s) => ({
      skill: s.name,
      priority: s.priority,
      action: `Advance from ${s.currentScore}% to ${s.targetScore}% via applied architecture and real-world practice.`,
    })),
    ...missingSkills.filter((s) => s.priority !== 'High').map((s) => ({
      skill: s.name,
      priority: s.priority,
      action: `Add practical familiarity with ${s.name} to round out your ${targetRole} toolkit.`,
    })),
  ].slice(0, 6);

  let suggestedTechnologies = [
    ...new Set([
      ...missingSkills.map((s) => s.name),
      ...skillsToImprove.map((s) => s.name),
    ]),
  ].slice(0, 6);

  let summary = `Based on your ${yearsOfExperience} year(s) of experience and ${currentSkills.length} listed skills, you already have ${existingSkills.length} relevant competencies toward ${targetRole}. Focusing on ${gapCount} targeted gap areas will significantly boost your readiness.`;
  let isAiGenerated = false;

  if (isGeminiConfigured()) {
    const prompt = `You are Skillora AI, a senior engineering career mentor.
Analyze the skill gap between the user's current profile and target role.
Return realistic, encouraging, structured guidance.

User Input:
- Target Role: ${targetRole}
- Years of Experience: ${yearsOfExperience}
- Career Goal: ${careerGoal}
- Current Skills: ${JSON.stringify(currentSkills)}
- Missing Benchmark Skills: ${JSON.stringify(missingSkills.map((s) => s.name))}
- Skills To Improve: ${JSON.stringify(skillsToImprove.map((s) => ({ name: s.name, current: s.currentScore, target: s.targetScore })))}

Return valid JSON only:
{
  "summary": "2-3 sentence realistic assessment",
  "estimatedTimeline": "realistic range e.g. 10-14 weeks at 8-10 hrs/week",
  "suggestedTechnologies": ["tech1", "tech2", "tech3", "tech4", "tech5"],
  "learningPriorities": [
    { "skill": "skill name", "priority": "High|Medium|Low", "action": "specific actionable recommendation" }
  ]
}`;

    const aiRes = await generateStructuredJSON(prompt);
    if (aiRes?.summary) {
      summary = aiRes.summary;
      if (aiRes.estimatedTimeline) estimatedTimeline = aiRes.estimatedTimeline;
      if (Array.isArray(aiRes.suggestedTechnologies) && aiRes.suggestedTechnologies.length > 0) {
        suggestedTechnologies = aiRes.suggestedTechnologies.slice(0, 6);
      }
      if (Array.isArray(aiRes.learningPriorities) && aiRes.learningPriorities.length > 0) {
        learningPriorities = aiRes.learningPriorities.slice(0, 6);
      }
      isAiGenerated = true;
    }
  }

  // Match real upcoming MongoDB events that address missing/improve skills or target role categories
  const gapCategories = [
    ...new Set([
      ...missingSkills.map((s) => s.category),
      ...benchmarks.map((b) => b.category),
    ]),
  ];

  const relevantEvents = await Event.find({
    status: 'published',
    registrationDeadline: { $gte: new Date() },
    $or: [
      { category: { $in: gapCategories } },
      {
        requiredSkills: {
          $in: missingSkills
            .map((s) => new RegExp(s.name.split(/[\s/]+/)[0], 'i'))
            .slice(0, 5),
        },
      },
    ],
  })
    .populate('organizer', 'name organization')
    .sort({ availableSeats: -1, date: 1 })
    .limit(4)
    .lean();

  const readinessScore = Math.round(
    radarComparison.reduce((acc, item) => acc + Math.min(item.current, item.target), 0) /
      Math.max(
        1,
        radarComparison.reduce((acc, item) => acc + item.target, 0)
      ) *
      100
  );

  const analysis = {
    targetRole,
    readinessScore,
    existingSkills,
    missingSkills,
    skillsToImprove,
    learningPriorities,
    suggestedTechnologies,
    estimatedTimeline,
    radarComparison,
    relevantEvents,
    summary,
    isAiGenerated,
    disclaimer:
      'AI-generated estimates and timelines are provided as career guidance rather than guaranteed employment outcomes.',
    generatedAt: new Date(),
  };

  const profile = await SkillProfile.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        currentSkills,
        targetRole,
        yearsOfExperience,
        careerGoal,
        skillGaps: [
          ...missingSkills.map((s) => s.name),
          ...skillsToImprove.map((s) => s.name),
        ],
        analysis,
      },
    },
    { upsert: true, new: true }
  );

  return profile;
}

function buildFallbackRoadmap(targetRole, existingSkills, weeklyHours, careerObjectives) {
  const benchmarks = getBenchmarkForRole(targetRole);
  const coreSkills = benchmarks.slice(0, 3).map((b) => b.name);
  const advSkills = benchmarks.slice(3, 6).map((b) => b.name);
  const paceMultiplier = weeklyHours >= 15 ? 0.75 : weeklyHours <= 5 ? 1.5 : 1;
  const w = (base) => `${Math.max(1, Math.round(base * paceMultiplier))} weeks`;

  const phases = [
    {
      phaseNumber: 1,
      title: 'Phase 1: Fundamentals',
      estimatedDuration: w(2),
      objectives: [
        `Solidify core engineering principles and tooling required for ${targetRole}`,
        `Bridge baseline gaps around ${existingSkills[0]?.name || 'programming logic'} and version control`,
      ],
      skillsToDevelop: ['Git & GitHub Workflows', coreSkills[0] || 'Core Language Fluency', 'Problem Solving'],
      suggestedProjects: [`CLI or starter utility demonstrating clean ${targetRole} fundamentals`],
      resources: [
        'Official language & framework documentation',
        'Skillora AI Beginner Workshops & Bootcamps',
      ],
      checklist: [
        { id: 'p1-1', title: `Complete baseline review of ${coreSkills[0] || 'core syntax'}`, completed: false },
        { id: 'p1-2', title: 'Set up modern Git workflow and clean project template', completed: false },
        { id: 'p1-3', title: 'Finish 1 foundational Skillora workshop or practice lab', completed: false },
      ],
    },
    {
      phaseNumber: 2,
      title: 'Phase 2: Core Technical Skills',
      estimatedDuration: w(4),
      objectives: [
        `Develop production fluency in primary ${targetRole} stack components`,
        'Implement reliable data flow, validation, and modular architecture',
      ],
      skillsToDevelop: coreSkills,
      suggestedProjects: [`Full functional core module applying ${coreSkills.join(' & ')}`],
      resources: [
        'Interactive architecture guides & official tutorials',
        'Intermediate Skillora technical sessions',
      ],
      checklist: [
        { id: 'p2-1', title: `Build hands-on exercises using ${coreSkills[1] || coreSkills[0]}`, completed: false },
        { id: 'p2-2', title: 'Implement authentication, error handling, and persistence', completed: false },
        { id: 'p2-3', title: 'Write unit/integration checks for core features', completed: false },
      ],
    },
    {
      phaseNumber: 3,
      title: 'Phase 3: Advanced Skills',
      estimatedDuration: w(3),
      objectives: [
        'Master performance optimization, security hardening, and scalable patterns',
        `Explore advanced ${targetRole} ecosystem practices`,
      ],
      skillsToDevelop: advSkills.length ? advSkills : ['System Design', 'Security', 'Cloud Deployment'],
      suggestedProjects: ['Scalable, observable service or AI-integrated workflow with caching and tests'],
      resources: [
        'System design case studies & engineering blogs',
        'Advanced Skillora conferences and masterclasses',
      ],
      checklist: [
        { id: 'p3-1', title: `Apply ${advSkills[0] || 'scalable design'} in a real codebase`, completed: false },
        { id: 'p3-2', title: 'Profile performance and fix bottlenecks', completed: false },
        { id: 'p3-3', title: 'Containerize or deploy an application to cloud infrastructure', completed: false },
      ],
    },
    {
      phaseNumber: 4,
      title: 'Phase 4: Projects and Practical Experience',
      estimatedDuration: w(4),
      objectives: [
        `Deliver an end-to-end capstone aligned with: ${careerObjectives || targetRole}`,
        'Document architecture decisions, trade-offs, and measurable outcomes',
      ],
      skillsToDevelop: ['End-to-End Delivery', 'Technical Documentation', 'Code Review'],
      suggestedProjects: [
        `Production-grade ${targetRole} Capstone Portfolio Application`,
        'Open-source contribution or community hackathon build',
      ],
      resources: [
        'Public GitHub portfolio benchmarks',
        'Peer feedback & live demo workshops',
      ],
      checklist: [
        { id: 'p4-1', title: 'Scope and architect your flagship capstone project', completed: false },
        { id: 'p4-2', title: 'Deploy live demo with comprehensive README and architecture notes', completed: false },
        { id: 'p4-3', title: 'Complete peer code review or demo day presentation', completed: false },
      ],
    },
    {
      phaseNumber: 5,
      title: 'Phase 5: Interview Preparation and Career Readiness',
      estimatedDuration: w(2),
      objectives: [
        `Prepare confidently for ${targetRole} technical, system design, and behavioral interviews`,
        'Refine resume, portfolio storytelling, and technical networking',
      ],
      skillsToDevelop: ['Technical Communication', 'System Design Interviews', 'Algorithms & Debugging'],
      suggestedProjects: ['Curated portfolio case-study deck & mock interview log'],
      resources: [
        'Mock technical interviews & STAR behavioral templates',
        'Skillora AI Career Readiness Events',
      ],
      checklist: [
        { id: 'p5-1', title: 'Complete 5 timed technical problem-solving & design sessions', completed: false },
        { id: 'p5-2', title: 'Update resume and portfolio with quantified project outcomes', completed: false },
        { id: 'p5-3', title: 'Conduct 2 mock interviews and refine weak areas', completed: false },
      ],
    },
  ];

  const totalEstimatedWeeks = Math.max(8, Math.round(15 * paceMultiplier));
  return { phases, totalEstimatedWeeks, isAiGenerated: false };
}

export async function generateCareerRoadmap(user, payload) {
  const targetRole = payload.targetRole?.trim() || user.careerGoal || 'Full Stack Developer';
  const weeklyHours = Math.max(1, Math.min(80, Number(payload.weeklyHours) || 10));
  const currentExperience =
    payload.currentExperience?.trim() || user.experienceLevel || 'Intermediate';
  const careerObjectives =
    payload.careerObjectives?.trim() || user.careerGoal || `Become a job-ready ${targetRole}`;
  const existingSkills = normalizeUserSkills(
    payload.existingSkills?.length ? payload.existingSkills : user.skills
  );

  let roadmapData = buildFallbackRoadmap(
    targetRole,
    existingSkills,
    weeklyHours,
    careerObjectives
  );

  if (isGeminiConfigured()) {
    const prompt = `You are Skillora AI, a principal technical career architect.
Generate a realistic, structured 5-phase career roadmap tailored to the user.

User Details:
- Current Experience: ${currentExperience}
- Existing Skills: ${JSON.stringify(existingSkills)}
- Target Role: ${targetRole}
- Weekly Learning Hours: ${weeklyHours}
- Career Objectives: ${careerObjectives}

REQUIRED PHASES (keep exact phaseNumber 1..5 and exact phase titles):
1. "Phase 1: Fundamentals"
2. "Phase 2: Core Technical Skills"
3. "Phase 3: Advanced Skills"
4. "Phase 4: Projects and Practical Experience"
5. "Phase 5: Interview Preparation and Career Readiness"

Return valid JSON only:
{
  "totalEstimatedWeeks": 16,
  "phases": [
    {
      "phaseNumber": 1,
      "title": "Phase 1: Fundamentals",
      "estimatedDuration": "2 weeks",
      "objectives": ["obj1", "obj2"],
      "skillsToDevelop": ["skill1", "skill2", "skill3"],
      "suggestedProjects": ["project1"],
      "resources": ["resource1", "resource2"],
      "checklist": [
        { "id": "p1-1", "title": "concrete task 1" },
        { "id": "p1-2", "title": "concrete task 2" },
        { "id": "p1-3", "title": "concrete task 3" }
      ]
    }
  ]
}`;

    const aiRes = await generateStructuredJSON(prompt, { timeoutMs: 20000 });
    if (Array.isArray(aiRes?.phases) && aiRes.phases.length === 5) {
      const normalizedPhases = aiRes.phases.map((p, idx) => ({
        phaseNumber: p.phaseNumber || idx + 1,
        title: p.title || roadmapData.phases[idx].title,
        estimatedDuration: p.estimatedDuration || roadmapData.phases[idx].estimatedDuration,
        objectives: Array.isArray(p.objectives) ? p.objectives : [],
        skillsToDevelop: Array.isArray(p.skillsToDevelop) ? p.skillsToDevelop : [],
        suggestedProjects: Array.isArray(p.suggestedProjects) ? p.suggestedProjects : [],
        resources: Array.isArray(p.resources) ? p.resources : [],
        checklist: Array.isArray(p.checklist)
          ? p.checklist.map((item, cIdx) => ({
              id: item.id || `p${idx + 1}-${cIdx + 1}`,
              title: item.title || `Milestone ${cIdx + 1}`,
              completed: false,
            }))
          : roadmapData.phases[idx].checklist,
      }));

      roadmapData = {
        phases: normalizedPhases,
        totalEstimatedWeeks: Number(aiRes.totalEstimatedWeeks) || roadmapData.totalEstimatedWeeks,
        isAiGenerated: true,
      };
    }
  }

  const totalTasks = roadmapData.phases.reduce((sum, p) => sum + p.checklist.length, 0);

  const roadmap = {
    targetRole,
    weeklyHours,
    careerObjectives,
    totalEstimatedWeeks: roadmapData.totalEstimatedWeeks,
    phases: roadmapData.phases,
    isAiGenerated: roadmapData.isAiGenerated,
    disclaimer:
      'AI-generated roadmaps and durations are structured learning guidance rather than guaranteed career timelines.',
    generatedAt: new Date(),
  };

  const profile = await SkillProfile.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        currentSkills: existingSkills,
        targetRole,
        weeklyHours,
        careerGoal: careerObjectives,
        roadmap,
        progress: {
          completedTasks: 0,
          totalTasks,
          percentage: 0,
        },
      },
    },
    { upsert: true, new: true }
  );

  return profile;
}

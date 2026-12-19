import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const roadmapPhaseSchema = new mongoose.Schema(
  {
    phaseNumber: { type: Number, required: true },
    title: { type: String, required: true },
    estimatedDuration: { type: String, default: '' },
    objectives: { type: [String], default: [] },
    skillsToDevelop: { type: [String], default: [] },
    suggestedProjects: { type: [String], default: [] },
    resources: { type: [String], default: [] },
    checklist: { type: [checklistItemSchema], default: [] },
  },
  { _id: false }
);

const skillProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    currentSkills: [
      {
        name: { type: String, required: true },
        level: { type: String, default: 'Intermediate' },
        proficiency: { type: Number, min: 0, max: 100, default: 50 },
      },
    ],
    targetRole: {
      type: String,
      trim: true,
      default: '',
    },
    yearsOfExperience: {
      type: Number,
      default: 0,
    },
    weeklyHours: {
      type: Number,
      default: 8,
    },
    careerGoal: {
      type: String,
      trim: true,
      default: '',
    },
    skillGaps: {
      type: [String],
      default: [],
    },
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    roadmap: {
      targetRole: String,
      weeklyHours: Number,
      careerObjectives: String,
      totalEstimatedWeeks: Number,
      phases: { type: [roadmapPhaseSchema], default: [] },
      isAiGenerated: { type: Boolean, default: false },
      disclaimer: String,
      generatedAt: Date,
    },
    progress: {
      completedTasks: { type: Number, default: 0 },
      totalTasks: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 },
    },
    cachedRecommendations: {
      items: { type: [mongoose.Schema.Types.Mixed], default: [] },
      profileHash: { type: String, default: '' },
      generatedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

const SkillProfile = mongoose.model('SkillProfile', skillProfileSchema);
export default SkillProfile;

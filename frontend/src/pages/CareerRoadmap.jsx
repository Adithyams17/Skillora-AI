import { useEffect, useState } from 'react';
import {
  Map,
  Sparkles,
  CheckSquare,
  Square,
  RefreshCw,
  Clock,
  BookOpen,
  FolderGit2,
  Info,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { aiService } from '../services/aiService';
import { TARGET_ROLES } from '../utils/constants';

export default function CareerRoadmap() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    targetRole: user?.careerGoal || 'Full Stack Developer',
    currentExperience: user?.experienceLevel || 'Intermediate',
    weeklyHours: 10,
    careerObjectives: user?.careerGoal || 'Become job-ready and ship production projects',
    existingSkillsInput: (user?.skills || []).map((s) => s.name).join(', '),
  });

  const [roadmap, setRoadmap] = useState(null);
  const [progress, setProgress] = useState({ completedTasks: 0, totalTasks: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    aiService
      .getSkillProfile()
      .then((res) => {
        if (res?.skillProfile?.roadmap?.phases?.length) {
          setRoadmap(res.skillProfile.roadmap);
          setProgress(res.skillProfile.progress || { completedTasks: 0, totalTasks: 0, percentage: 0 });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async (e) => {
    e?.preventDefault();
    setError('');
    setGenerating(true);
    try {
      const existingSkills = form.existingSkillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await aiService.generateRoadmap({
        targetRole: form.targetRole,
        currentExperience: form.currentExperience,
        weeklyHours: Number(form.weeklyHours),
        careerObjectives: form.careerObjectives,
        existingSkills,
      });
      setRoadmap(res.roadmap);
      setProgress(res.progress || { completedTasks: 0, totalTasks: 0, percentage: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleItem = async (phaseNumber, itemId, currentCompleted) => {
    try {
      const res = await aiService.toggleChecklistItem({
        phaseNumber,
        itemId,
        completed: !currentCompleted,
      });
      setRoadmap(res.roadmap);
      setProgress(res.progress);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="AI Career Roadmap"
      subtitle="Generate and track a structured 5-phase learning journey saved to your account."
    >
      <div className="space-y-6">
        <form onSubmit={handleGenerate} className="glass-card p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Target Role
              </label>
              <input
                type="text"
                list="roadmap-roles"
                required
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="input-field"
              />
              <datalist id="roadmap-roles">
                {TARGET_ROLES.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Current Experience
              </label>
              <select
                value={form.currentExperience}
                onChange={(e) => setForm({ ...form, currentExperience: e.target.value })}
                className="input-field"
              >
                {['Student', 'Beginner', 'Intermediate', 'Senior', 'Lead'].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Weekly Learning Hours
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={form.weeklyHours}
                onChange={(e) => setForm({ ...form, weeklyHours: Number(e.target.value) })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Existing Skills (comma-separated)
              </label>
              <input
                type="text"
                value={form.existingSkillsInput}
                onChange={(e) => setForm({ ...form, existingSkillsInput: e.target.value })}
                placeholder="JavaScript, Python, Git"
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[240px]">
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Career Objectives
              </label>
              <input
                type="text"
                value={form.careerObjectives}
                onChange={(e) => setForm({ ...form, careerObjectives: e.target.value })}
                placeholder="Transition into AI engineering and deploy production apps"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={generating} className="btn-primary py-2.5">
              {roadmap ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {generating
                ? 'Generating Roadmap...'
                : roadmap
                  ? 'Regenerate Roadmap'
                  : 'Generate 5-Phase Roadmap'}
            </button>
          </div>
          {error && <p className="text-sm text-rose-400">{error}</p>}
        </form>

        {loading ? (
          <LoadingSpinner label="Loading your career roadmap..." />
        ) : !roadmap?.phases?.length ? (
          <div className="glass-card p-10 text-center">
            <Map className="mx-auto h-10 w-10 text-[#7C5CFC]" />
            <h2 className="mt-3 font-display text-lg font-bold text-[#F8FAFC]">
              No roadmap generated yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#94A3B8]">
              Fill in your target role and weekly study budget above to generate a personalized
              5-phase learning roadmap.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Progress Header */}
            <div className="glass-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple">{roadmap.targetRole}</Badge>
                    <Badge variant="cyan">
                      <Clock className="h-3 w-3" /> ~{roadmap.totalEstimatedWeeks} weeks
                    </Badge>
                    <Badge variant="slate">{roadmap.weeklyHours} hrs/week</Badge>
                  </div>
                  <p className="mt-2 text-xs text-[#94A3B8]">{roadmap.careerObjectives}</p>
                </div>

                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-[#22D3EE]">
                    {progress.percentage}% Complete
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    {progress.completedTasks} of {progress.totalTasks} milestones checked
                  </p>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE] transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>

              {roadmap.disclaimer && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                  <Info className="h-3.5 w-3.5 text-[#22D3EE]" />
                  {roadmap.disclaimer}
                </p>
              )}
            </div>

            {/* 5 Phases */}
            <div className="space-y-5">
              {roadmap.phases.map((phase) => {
                const doneCount = phase.checklist.filter((c) => c.completed).length;
                return (
                  <div key={phase.phaseNumber} className="glass-card p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                          {phase.title}
                        </h3>
                        <p className="text-xs text-[#22D3EE]">
                          Estimated Duration: {phase.estimatedDuration}
                        </p>
                      </div>
                      <Badge variant={doneCount === phase.checklist.length ? 'emerald' : 'slate'}>
                        {doneCount} / {phase.checklist.length} Done
                      </Badge>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Learning Objectives
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#F8FAFC]/90">
                          {phase.objectives.map((obj, i) => (
                            <li key={i}>• {obj}</li>
                          ))}
                        </ul>

                        <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Skills to Develop
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {phase.skillsToDevelop.map((s) => (
                            <Badge key={s} variant="purple">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          <FolderGit2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                          Suggested Projects
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#F8FAFC]/90">
                          {phase.suggestedProjects.map((proj, i) => (
                            <li key={i}>• {proj}</li>
                          ))}
                        </ul>

                        <p className="mb-2 mt-4 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          <BookOpen className="h-3.5 w-3.5 text-[#7C5CFC]" />
                          Resources & Activities
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#94A3B8]">
                          {phase.resources.map((resItem, i) => (
                            <li key={i}>• {resItem}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Completion Checklist
                        </p>
                        <div className="space-y-2">
                          {phase.checklist.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                handleToggleItem(phase.phaseNumber, item.id, item.completed)
                              }
                              className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition-all ${
                                item.completed
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 line-through'
                                  : 'border-white/[0.08] bg-[#0B1020]/60 text-[#F8FAFC] hover:border-[#7C5CFC]/40'
                              }`}
                            >
                              {item.completed ? (
                                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                              ) : (
                                <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                              )}
                              <span>{item.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

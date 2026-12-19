import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Sparkles,
  Plus,
  X,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { aiService } from '../services/aiService';
import { SKILL_LEVELS, TARGET_ROLES, formatDate } from '../utils/constants';

export default function SkillAnalysis() {
  const { user } = useAuth();
  const [targetRole, setTargetRole] = useState(user?.careerGoal || 'Full Stack Developer');
  const [careerGoal, setCareerGoal] = useState(user?.careerGoal || '');
  const [yearsOfExperience, setYearsOfExperience] = useState(user?.yearsOfExperience || 1);
  const [skills, setSkills] = useState(
    user?.skills?.length
      ? user.skills
      : [
          { name: 'JavaScript', level: 'Intermediate' },
          { name: 'React.js', level: 'Intermediate' },
        ]
  );
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate' });

  const [analysis, setAnalysis] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    aiService
      .getSkillProfile()
      .then((res) => {
        if (res?.skillProfile?.analysis) {
          setAnalysis(res.skillProfile.analysis);
        }
        if (res?.skillProfile?.currentSkills?.length) {
          setSkills(
            res.skillProfile.currentSkills.map((s) => ({
              name: s.name,
              level: s.level || 'Intermediate',
            }))
          );
        }
        if (res?.skillProfile?.targetRole) {
          setTargetRole(res.skillProfile.targetRole);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingInitial(false));
  }, []);

  const addSkill = () => {
    const trimmed = newSkill.name.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return;
    setSkills((p) => [...p, { name: trimmed, level: newSkill.level }]);
    setNewSkill({ name: '', level: 'Intermediate' });
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setAnalyzing(true);
    try {
      const res = await aiService.analyzeSkillGap({
        currentSkills: skills,
        targetRole,
        careerGoal: careerGoal || targetRole,
        yearsOfExperience,
      });
      setAnalysis(res.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <DashboardLayout
      title="AI Skill Gap Analysis"
      subtitle="Compare your current technical skills against target role benchmarks."
    >
      <div className="space-y-6">
        <form onSubmit={handleAnalyze} className="glass-card p-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Target Job Role
              </label>
              <select
                value={TARGET_ROLES.includes(targetRole) ? targetRole : 'custom'}
                onChange={(e) => {
                  if (e.target.value !== 'custom') setTargetRole(e.target.value);
                }}
                className="input-field"
              >
                {TARGET_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
                <option value="custom">Custom Role...</option>
              </select>
              {!TARGET_ROLES.includes(targetRole) && (
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Enter custom target role"
                  className="input-field mt-2"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Career Goal
              </label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                placeholder="e.g. Build scalable AI systems"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={40}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#94A3B8]">
              Current Technical Skills & Proficiency
            </label>
            <div className="mb-3 flex flex-wrap gap-2">
              {skills.map((s) => (
                <Badge key={s.name} variant="purple" className="px-3 py-1">
                  {s.name} • {s.level}
                  <button
                    type="button"
                    onClick={() => setSkills((p) => p.filter((x) => x.name !== s.name))}
                    className="ml-1 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <input
                type="text"
                value={newSkill.name}
                onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Add skill (e.g. Python, SQL, AWS)"
                className="input-field max-w-xs"
              />
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}
                className="input-field w-40"
              >
                {SKILL_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button type="button" onClick={addSkill} className="btn-secondary">
                <Plus className="h-4 w-4" />
                Add
              </button>
              <button type="submit" disabled={analyzing} className="btn-primary ml-auto">
                <Sparkles className="h-4 w-4" />
                {analyzing ? 'Analyzing Profile...' : 'Run AI Skill Analysis'}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}
        </form>

        {loadingInitial ? (
          <LoadingSpinner label="Checking saved analysis..." />
        ) : (
          analysis && (
            <div className="space-y-6">
              {/* Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#22D3EE]/25 bg-[#22D3EE]/10 px-4 py-3 text-xs text-[#22D3EE]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {analysis.disclaimer}{' '}
                  {analysis.isAiGenerated ? '(Enhanced with Gemini AI)' : '(Deterministic Benchmark Mode)'}
                </span>
              </div>

              {/* Overview + Timeline */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="glass-card p-6 lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <Badge variant="cyan">Target: {analysis.targetRole}</Badge>
                    <div className="mt-4 flex items-baseline gap-3">
                      <span className="font-display text-4xl font-extrabold text-[#F8FAFC]">
                        {analysis.readinessScore}%
                      </span>
                      <span className="text-sm text-[#94A3B8]">Role Readiness</span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE]"
                        style={{ width: `${analysis.readinessScore}%` }}
                      />
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                      {analysis.summary}
                    </p>
                  </div>

                  <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#0B1020]/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
                      <Clock className="h-4 w-4" />
                      Estimated Learning Timeline
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#F8FAFC]">
                      {analysis.estimatedTimeline}
                    </p>
                  </div>
                </div>

                {/* Radar Chart */}
                <div className="glass-card p-6 lg:col-span-7">
                  <h2 className="mb-2 font-display text-base font-bold text-[#F8FAFC]">
                    Skill Comparison Radar (Current vs Target)
                  </h2>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={analysis.radarComparison || []}>
                        <PolarGrid stroke="rgba(255,255,255,0.1)" />
                        <PolarAngleAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, 100]}
                          tick={{ fill: '#64748B', fontSize: 10 }}
                        />
                        <Radar
                          name="Current"
                          dataKey="current"
                          stroke="#22D3EE"
                          fill="#22D3EE"
                          fillOpacity={0.3}
                        />
                        <Radar
                          name="Target Role"
                          dataKey="target"
                          stroke="#7C5CFC"
                          fill="#7C5CFC"
                          fillOpacity={0.2}
                        />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Bar Chart Comparison + Suggested Tech */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="glass-card p-6 lg:col-span-7">
                  <h2 className="mb-3 font-display text-base font-bold text-[#F8FAFC]">
                    Competency Gap Breakdown
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analysis.radarComparison || []}>
                        <XAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#11182B',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            color: '#F8FAFC',
                          }}
                        />
                        <Legend />
                        <Bar dataKey="current" name="Current %" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="target" name="Target %" fill="#7C5CFC" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card p-6 lg:col-span-5 space-y-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                      Existing Strengths
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(analysis.existingSkills || []).map((s) => (
                        <Badge key={s.name} variant="emerald">
                          <CheckCircle2 className="h-3 w-3" />
                          {s.name} ({s.proficiency}%)
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                      Missing Skills
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(analysis.missingSkills || []).length === 0 ? (
                        <span className="text-xs text-emerald-300">
                          No core missing skills detected!
                        </span>
                      ) : (
                        analysis.missingSkills.map((s) => (
                          <Badge key={s.name} variant="rose">
                            <AlertTriangle className="h-3 w-3" />
                            {s.name} ({s.priority})
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                      Suggested Technologies
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(analysis.suggestedTechnologies || []).map((tech) => (
                        <Badge key={tech} variant="cyan">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Priorities */}
              <div className="glass-card p-6">
                <h2 className="mb-4 font-display text-base font-bold text-[#F8FAFC]">
                  Recommended Learning Priorities
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {(analysis.learningPriorities || []).map((p, idx) => (
                    <div
                      key={`${p.skill}-${idx}`}
                      className="rounded-xl border border-white/[0.07] bg-[#0B1020]/70 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#F8FAFC]">{p.skill}</span>
                        <Badge
                          variant={
                            p.priority === 'High'
                              ? 'rose'
                              : p.priority === 'Medium'
                                ? 'amber'
                                : 'cyan'
                          }
                        >
                          {p.priority}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{p.action}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Relevant Events */}
              {analysis.relevantEvents?.length > 0 && (
                <div className="glass-card p-6">
                  <h2 className="mb-4 font-display text-base font-bold text-[#F8FAFC]">
                    Workshops & Events That Close Your Gaps
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {analysis.relevantEvents.map((ev) => (
                      <Link
                        key={ev._id}
                        to={`/events/${ev._id}`}
                        className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0B1020]/60 p-4 hover:border-[#7C5CFC]/40"
                      >
                        <div className="min-w-0 pr-3">
                          <Badge variant="purple">{ev.category}</Badge>
                          <p className="mt-2 truncate text-sm font-bold text-[#F8FAFC]">
                            {ev.title}
                          </p>
                          <p className="mt-1 text-xs text-[#94A3B8]">
                            {formatDate(ev.date)} • {ev.availableSeats} seats left
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </DashboardLayout>
  );
}

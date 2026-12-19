import { useState, useEffect } from 'react';
import { Save, Plus, X, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { SKILL_LEVELS, TARGET_ROLES } from '../utils/constants';

export default function Profile() {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    experienceLevel: 'Intermediate',
    yearsOfExperience: 0,
    careerGoal: '',
    bio: '',
    organization: '',
    interests: [],
    preferredTechnologies: [],
    skills: [],
  });

  const [newSkill, setNewSkill] = useState({ name: '', level: 'Intermediate' });
  const [newInterest, setNewInterest] = useState('');
  const [newTech, setNewTech] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        experienceLevel: user.experienceLevel || 'Intermediate',
        yearsOfExperience: user.yearsOfExperience || 0,
        careerGoal: user.careerGoal || '',
        bio: user.bio || '',
        organization: user.organization || '',
        interests: user.interests || [],
        preferredTechnologies: user.preferredTechnologies || [],
        skills: user.skills || [],
      });
    }
  }, [user]);

  const addSkill = () => {
    const trimmed = newSkill.name.trim();
    if (!trimmed) return;
    if (form.skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return;
    setForm((p) => ({ ...p, skills: [...p.skills, { name: trimmed, level: newSkill.level }] }));
    setNewSkill({ name: '', level: 'Intermediate' });
  };

  const addTag = (field, value, setter) => {
    const trimmed = value.trim();
    if (!trimmed || form[field].includes(trimmed)) return;
    setForm((p) => ({ ...p, [field]: [...p[field], trimmed] }));
    setter('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await authService.updateProfile(form);
      setUser(res.user);
      setStatus({ type: 'success', text: 'Profile saved and AI recommendations refreshed.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Profile & Skill Stack"
      subtitle="Keep your skills, proficiency, and career targets up to date for better AI matching."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {status.text && (
          <div
            className={`flex items-center gap-2.5 rounded-xl border p-4 text-sm ${
              status.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        <div className="glass-card p-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Target Career Role / Goal
            </label>
            <input
              type="text"
              list="target-role-options"
              value={form.careerGoal}
              onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
              placeholder="e.g. AI Engineer"
              className="input-field"
            />
            <datalist id="target-role-options">
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Experience Level
            </label>
            <select
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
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
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Bio / Summary
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Share your background and what you want to build next..."
              className="input-field"
            />
          </div>
        </div>

        {/* Technical Skills */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Technical Skills & Proficiency
          </h2>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s) => (
              <Badge key={s.name} variant="purple" className="py-1 px-3">
                <span>
                  {s.name} • {s.level}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      skills: p.skills.filter((item) => item.name !== s.name),
                    }))
                  }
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
              placeholder="Add skill (e.g. Python, React, Docker)"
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
              Add Skill
            </button>
          </div>
        </div>

        {/* Interests & Preferred Technologies */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card p-6 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#F8FAFC]">Career Interests</h3>
            <div className="flex flex-wrap gap-2">
              {form.interests.map((tag) => (
                <Badge key={tag} variant="cyan">
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        interests: p.interests.filter((x) => x !== tag),
                      }))
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  (e.preventDefault(), addTag('interests', newInterest, setNewInterest))
                }
                placeholder="e.g. Generative AI"
                className="input-field"
              />
              <button
                type="button"
                onClick={() => addTag('interests', newInterest, setNewInterest)}
                className="btn-secondary shrink-0"
              >
                Add
              </button>
            </div>
          </div>

          <div className="glass-card p-6 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#F8FAFC]">
              Preferred Technologies
            </h3>
            <div className="flex flex-wrap gap-2">
              {form.preferredTechnologies.map((tag) => (
                <Badge key={tag} variant="emerald">
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        preferredTechnologies: p.preferredTechnologies.filter((x) => x !== tag),
                      }))
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  (e.preventDefault(), addTag('preferredTechnologies', newTech, setNewTech))
                }
                placeholder="e.g. TypeScript, PyTorch"
                className="input-field"
              />
              <button
                type="button"
                onClick={() => addTag('preferredTechnologies', newTech, setNewTech)}
                className="btn-secondary shrink-0"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Profile...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

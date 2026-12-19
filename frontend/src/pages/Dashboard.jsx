import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  CalendarClock,
  Cpu,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Compass,
  Map,
  UserCog,
  Clock,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { aiService } from '../services/aiService';
import { formatDate } from '../utils/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [aiPowered, setAiPowered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshingRecs, setRefreshingRecs] = useState(false);

  const loadDashboard = async () => {
    try {
      const [prof, recs] = await Promise.all([
        authService.getProfile(),
        aiService.getRecommendations(false),
      ]);
      setProfileData(prof);
      setRecommendations(recs.recommendations || []);
      setAiPowered(Boolean(recs.aiPowered));
    } catch {
      // handled cleanly via empty states
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleRefreshRecs = async () => {
    setRefreshingRecs(true);
    try {
      const recs = await aiService.getRecommendations(true);
      setRecommendations(recs.recommendations || []);
      setAiPowered(Boolean(recs.aiPowered));
    } finally {
      setRefreshingRecs(false);
    }
  };

  const stats = profileData?.stats || {
    totalRegisteredEvents: 0,
    upcomingEventsCount: 0,
    skillsIdentified: user?.skills?.length || 0,
    learningProgress: 0,
  };

  const skillProfile = profileData?.skillProfile;
  const upcomingEvents = profileData?.upcomingEvents || [];
  const recentlyViewed = profileData?.recentlyViewedEvents || [];

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name || 'Learner'}!`}
      subtitle="Your personalized skill growth, AI insights, and upcoming technology events."
    >
      {loading ? (
        <LoadingSpinner label="Loading your Skillora dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Registered Events</span>
                <Ticket className="h-4 w-4 text-[#7C5CFC]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
                {stats.totalRegisteredEvents}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">Active & attended sessions</p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Upcoming Events</span>
                <CalendarClock className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
                {stats.upcomingEventsCount}
              </p>
              <p className="mt-1 text-xs text-[#22D3EE]">Confirmed on your calendar</p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Skills Identified</span>
                <Cpu className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
                {stats.skillsIdentified}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {user?.careerGoal ? `Goal: ${user.careerGoal}` : 'Update profile to refine'}
              </p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Learning Progress</span>
                <TrendingUp className="h-4 w-4 text-amber-300" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[#F8FAFC]">
                {stats.learningProgress}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE]"
                  style={{ width: `${stats.learningProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Quick Actions
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/events" className="btn-primary">
                <Compass className="h-4 w-4" />
                Explore Events
              </Link>
              <Link to="/skill-analysis" className="btn-secondary">
                <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                Run Skill Gap Analysis
              </Link>
              <Link to="/career-roadmap" className="btn-secondary">
                <Map className="h-4 w-4 text-[#7C5CFC]" />
                View Career Roadmap
              </Link>
              <Link to="/profile" className="btn-secondary">
                <UserCog className="h-4 w-4" />
                Update Skills & Goals
              </Link>
            </div>
          </div>

          {/* Recommended Events + AI Career Insights */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="glass-card p-6 lg:col-span-8">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                      AI Recommended Events
                    </h2>
                    <Badge variant={aiPowered ? 'cyan' : 'purple'}>
                      {aiPowered ? 'Gemini AI' : 'Smart Match'}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#94A3B8]">
                    Real upcoming events matched to your skills, goals, and experience.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRefreshRecs}
                  disabled={refreshingRecs}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshingRecs ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {recommendations.length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 text-sm text-[#94A3B8]">
                  No open recommendations right now. Check{' '}
                  <Link to="/events" className="text-[#22D3EE] underline">
                    Explore Events
                  </Link>{' '}
                  or update your profile skills!
                </p>
              ) : (
                <div className="space-y-3">
                  {recommendations.slice(0, 4).map((rec) => (
                    <div
                      key={rec.eventId}
                      className="rounded-xl border border-white/[0.07] bg-[#0B1020]/60 p-4 transition-colors hover:border-[#7C5CFC]/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="cyan">{rec.matchPercentage}% Match</Badge>
                            <Badge variant="slate">{rec.event?.category}</Badge>
                            <span className="text-xs text-[#94A3B8]">
                              {formatDate(rec.event?.date)} • {rec.event?.availableSeats} seats left
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-sm font-bold text-[#F8FAFC]">
                            {rec.eventName}
                          </h3>
                        </div>
                        <Link
                          to={`/events/${rec.eventId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] hover:text-white"
                        >
                          View Event <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{rec.reason}</p>
                      {rec.careerValue && (
                        <p className="mt-1.5 text-[11px] text-emerald-300/90">
                          Career impact: {rec.careerValue}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Career Insights + Skill Progress */}
            <div className="space-y-6 lg:col-span-4">
              <div className="glass-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                    AI Career Insights
                  </h2>
                  <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                </div>

                {skillProfile?.analysis ? (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-white/[0.06] bg-[#0B1020]/60 p-3.5">
                      <p className="text-xs text-[#94A3B8]">
                        Target: <strong className="text-white">{skillProfile.analysis.targetRole}</strong>
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#22D3EE]">
                        {skillProfile.analysis.readinessScore}% Readiness
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                        {skillProfile.analysis.summary}
                      </p>
                    </div>
                    {skillProfile.skillGaps?.length > 0 && (
                      <div>
                        <p className="mb-1.5 text-xs font-medium text-[#94A3B8]">Priority Gaps:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {skillProfile.skillGaps.slice(0, 5).map((gap) => (
                            <Badge key={gap} variant="amber">
                              {gap}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <Link to="/skill-analysis" className="btn-secondary w-full text-xs">
                      Open Full Analysis
                    </Link>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs leading-relaxed text-[#94A3B8]">
                      Run your first AI Skill Gap Analysis to benchmark your current stack against
                      your target engineering role.
                    </p>
                    <Link to="/skill-analysis" className="btn-primary w-full text-xs">
                      Analyze My Skills
                    </Link>
                  </div>
                )}
              </div>

              <div className="glass-card p-6">
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">Skill Progress</h2>
                {user?.skills?.length > 0 ? (
                  <div className="mt-3 space-y-2.5">
                    {user.skills.slice(0, 5).map((s) => {
                      const pct =
                        s.level === 'Expert'
                          ? 95
                          : s.level === 'Advanced'
                            ? 80
                            : s.level === 'Intermediate'
                              ? 60
                              : 35;
                      return (
                        <div key={s.name}>
                          <div className="flex justify-between text-xs">
                            <span className="text-[#F8FAFC]">{s.name}</span>
                            <span className="text-[#94A3B8]">{s.level}</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[#94A3B8]">
                    Add your skills in{' '}
                    <Link to="/profile" className="text-[#22D3EE] underline">
                      My Profile
                    </Link>{' '}
                    to track progress.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Upcoming Events & Recently Viewed */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  My Upcoming Events
                </h2>
                <Link to="/my-registrations" className="text-xs font-semibold text-[#22D3EE]">
                  View All
                </Link>
              </div>
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">
                  You haven’t registered for upcoming events yet.{' '}
                  <Link to="/events" className="text-[#22D3EE] underline">
                    Discover workshops
                  </Link>
                  .
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingEvents.map((reg) => (
                    <Link
                      key={reg._id}
                      to={`/events/${reg.event?._id}`}
                      className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B1020]/60 p-3.5 hover:border-[#7C5CFC]/40"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-sm font-semibold text-[#F8FAFC]">
                          {reg.event?.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          {formatDate(reg.event?.date)} • {reg.event?.startTime} • {reg.event?.mode}
                        </p>
                      </div>
                      <Badge variant="emerald">Confirmed</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Recently Viewed Events
                </h2>
                <Clock className="h-4 w-4 text-[#94A3B8]" />
              </div>
              {recentlyViewed.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">
                  Events you inspect will appear here for quick access.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentlyViewed.map((ev) => (
                    <Link
                      key={ev._id}
                      to={`/events/${ev._id}`}
                      className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B1020]/60 p-3.5 hover:border-[#22D3EE]/40"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-sm font-semibold text-[#F8FAFC]">{ev.title}</p>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          {ev.category} • {formatDate(ev.date)}
                        </p>
                      </div>
                      <Badge variant="slate">{ev.availableSeats} seats</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Compass,
  Map,
  Radio,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Layers,
  Award,
  UserPlus,
  BrainCircuit,
  CalendarCheck2,
  Rocket,
  Quote,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import EventCard from '../components/events/EventCard';
import Badge from '../components/common/Badge';
import { eventService } from '../services/eventService';

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'AI Skill Gap Analysis',
    description:
      'Benchmark your current technical stack against target engineering roles to uncover missing skills and prioritized next steps.',
    accent: 'text-[#7C5CFC] bg-[#7C5CFC]/15',
  },
  {
    icon: Sparkles,
    title: 'Personalized Event Recommendations',
    description:
      'Hybrid matching pairs deterministic skill scoring with Gemini AI insights to surface real workshops tailored to your goals.',
    accent: 'text-[#22D3EE] bg-[#22D3EE]/15',
  },
  {
    icon: Map,
    title: 'Smart Career Roadmaps',
    description:
      'Generate structured 5-phase learning roadmaps with projects, estimated timelines, and interactive progress checklists.',
    accent: 'text-emerald-400 bg-emerald-500/15',
  },
  {
    icon: Radio,
    title: 'Real-Time Event Availability',
    description:
      'Watch live seat counts update instantly via Socket.IO with concurrency-safe registration that prevents overbooking.',
    accent: 'text-amber-300 bg-amber-500/15',
  },
];

const STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create your profile',
    description: 'Add your current skills, proficiency levels, experience, and target career role.',
  },
  {
    step: '02',
    icon: BrainCircuit,
    title: 'Analyze your skills',
    description: 'Run AI skill-gap diagnostics to visualize strengths, gaps, and priorities.',
  },
  {
    step: '03',
    icon: CalendarCheck2,
    title: 'Discover opportunities',
    description: 'Reserve seats in high-impact workshops, bootcamps, and tech conferences.',
  },
  {
    step: '04',
    icon: Rocket,
    title: 'Grow your career',
    description: 'Follow your 5-phase roadmap and track measurable progress week by week.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Ananya K.',
    role: 'Backend Engineer (Demo Profile)',
    quote:
      'Skillora AI pinpointed my gaps in Kubernetes and observability, matched me with two live workshops, and structured a 12-week transition plan.',
  },
  {
    name: 'Devon R.',
    role: 'Computer Science Graduate (Demo Profile)',
    quote:
      'Instead of guessing what to learn next, the radar comparison and phase checklist kept my full-stack interview prep focused every week.',
  },
  {
    name: 'Meera S.',
    role: 'Tech Community Organizer (Demo Profile)',
    quote:
      'Real-time seat tracking and organizer utilization analytics made managing our AI engineering workshops effortless.',
  },
];

export default function Home() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUsers: 0,
    totalRegistrations: 0,
    openSeats: 0,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      eventService.getEvents({ featured: 'true', limit: 3 }),
      eventService.getPublicStats(),
    ])
      .then(([eventsRes, statsRes]) => {
        if (!active) return;
        setFeaturedEvents(eventsRes.events || []);
        if (statsRes?.stats) setStats(statsRes.stats);
      })
      .catch(() => {
        // Fallback silently on landing if backend is still warming up
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#7C5CFC]/20 blur-[130px]" />
        <div className="pointer-events-none absolute top-40 right-0 h-[300px] w-[400px] rounded-full bg-[#22D3EE]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <Badge variant="purple" className="mb-5 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                Skillora AI • Discover Skills. Build Careers. Grow Smarter.
              </Badge>

              <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
                Your Skills. Your Future.{' '}
                <span className="bg-gradient-to-r from-[#7C5CFC] via-[#A78BFA] to-[#22D3EE] bg-clip-text text-transparent">
                  Powered by AI.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
                Discover the right opportunities, identify your skill gaps, and build a
                personalized career roadmap with AI.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/events" className="btn-primary px-6 py-3 text-base">
                  <Compass className="h-4 w-4" />
                  Explore Opportunities
                </Link>
                <Link to="/career-roadmap" className="btn-secondary px-6 py-3 text-base">
                  <Map className="h-4 w-4 text-[#22D3EE]" />
                  Build My Career Roadmap
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Gemini-Powered Career Intelligence
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#22D3EE]" />
                  Live Real-Time Seat Tracking
                </span>
              </div>
            </motion.div>

            {/* AI Dashboard Preview Illustration */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="glass-card relative overflow-hidden p-5 sm:p-6 shadow-glow">
                <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 text-xs font-medium text-[#94A3B8]">
                      Skillora Intelligence Preview
                    </span>
                  </div>
                  <Badge variant="cyan">AI Active</Badge>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-[#0B1020]/70 p-4">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                      <span>Role Readiness</span>
                      <TrendingUp className="h-4 w-4 text-[#22D3EE]" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC]">78%</p>
                    <p className="mt-1 text-[11px] text-emerald-400">
                      Target: AI Engineer
                    </p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE]" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-[#0B1020]/70 p-4">
                    <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                      <span>Top Skill Gaps</span>
                      <Layers className="h-4 w-4 text-[#7C5CFC]" />
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <Badge variant="purple">Vector DBs</Badge>
                      <Badge variant="cyan">RAG Pipelines</Badge>
                      <Badge variant="amber">MLOps</Badge>
                    </div>
                    <p className="mt-3 text-[11px] text-[#94A3B8]">
                      3 matching live workshops available
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-[#7C5CFC]/25 bg-gradient-to-r from-[#7C5CFC]/10 to-[#22D3EE]/10 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#22D3EE]">
                        Recommended Match • 94%
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#F8FAFC]">
                        Building Production RAG & AI Agents with Gemini
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        Bridges your Python skills directly into agentic AI architectures.
                      </p>
                    </div>
                    <Award className="h-5 w-5 shrink-0 text-[#7C5CFC]" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-y border-white/[0.07] bg-[#11182B]/40 py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="text-center">
            <p className="font-display text-3xl font-extrabold text-[#F8FAFC]">
              {stats.totalEvents || 22}+
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              Curated Tech Events
            </p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-extrabold text-[#22D3EE]">10</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              Engineering Domains
            </p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-extrabold text-[#7C5CFC]">
              {stats.openSeats || 1100}+
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              Live Open Seats
            </p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-extrabold text-emerald-400">
              {stats.totalUsers || 5}+
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              Active Members
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="cyan">Core Capabilities</Badge>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Everything you need to close skill gaps faster
            </h2>
            <p className="mt-3 text-sm text-[#94A3B8] sm:text-base">
              Built for students, developers, and organizers who value structured growth over
              endless guesswork.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description, accent }) => (
              <div key={title} className="glass-card-hover p-6">
                <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="about" className="border-y border-white/[0.07] bg-[#11182B]/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="purple">How It Works</Badge>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
              From current skills to career readiness in four steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ step, icon: Icon, title, description }) => (
              <div key={step} className="glass-card relative p-6">
                <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                  STEP {step}
                </span>
                <div className="my-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-[#F8FAFC]">
                  <Icon className="h-5 w-5 text-[#7C5CFC]" />
                </div>
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="emerald">Live Catalog</Badge>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
                Featured Technical Events
              </h2>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Upcoming workshops and bootcamps with real-time seat tracking.
              </p>
            </div>
            <Link to="/events" className="btn-secondary shrink-0">
              Browse All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredEvents.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="glass-card mt-10 p-8 text-center text-sm text-[#94A3B8]">
              Explore our full event directory on the{' '}
              <Link to="/events" className="font-semibold text-[#22D3EE] underline">
                Explore Events
              </Link>{' '}
              page.
            </div>
          )}
        </div>
      </section>

      {/* Demo Testimonials Section */}
      <section className="border-t border-white/[0.07] bg-[#11182B]/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="slate">Demo Testimonials</Badge>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
              Designed for ambitious learners & organizers
            </h2>
            <p className="mt-2 text-xs text-[#94A3B8]">
              Illustrative demo testimonials showcasing common Skillora AI workflows.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card flex flex-col justify-between p-6">
                <div>
                  <Quote className="mb-3 h-5 w-5 text-[#7C5CFC]" />
                  <p className="text-sm leading-relaxed text-[#F8FAFC]/90">“{t.quote}”</p>
                </div>
                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  <p className="text-sm font-semibold text-[#F8FAFC]">{t.name}</p>
                  <p className="text-xs text-[#94A3B8]">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card relative overflow-hidden p-8 text-center sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#7C5CFC]/20 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#22D3EE]/15 blur-[90px]" />

            <h2 className="relative font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
              Ready to accelerate your engineering career?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-[#94A3B8] sm:text-base">
              Create your Skillora AI account in seconds to get AI skill-gap insights,
              personalized event recommendations, and a 5-phase career roadmap.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/register" className="btn-primary px-7 py-3 text-base">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/events" className="btn-secondary px-7 py-3 text-base">
                Explore Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

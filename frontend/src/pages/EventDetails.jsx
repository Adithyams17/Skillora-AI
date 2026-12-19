import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Radio,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import { eventService } from '../services/eventService';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatDate, formatPrice } from '../utils/constants';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { joinEventRoom, leaveEventRoom, lastSeatUpdate } = useSocket();

  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    let active = true;
    setLoading(true);
    eventService
      .getEventById(id)
      .then((data) => {
        if (!active) return;
        setEvent(data.event);
        setIsRegistered(Boolean(data.isRegistered));
      })
      .catch((err) => {
        if (active) setFeedback({ type: 'error', text: err.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    joinEventRoom(id);
    return () => {
      active = false;
      leaveEventRoom(id);
    };
  }, [id, joinEventRoom, leaveEventRoom]);

  // Listen to Socket.IO real-time seat updates for this event
  useEffect(() => {
    if (!lastSeatUpdate || lastSeatUpdate.eventId !== id) return;
    setEvent((prev) =>
      prev
        ? {
            ...prev,
            availableSeats: lastSeatUpdate.availableSeats,
            capacity: lastSeatUpdate.capacity ?? prev.capacity,
          }
        : prev
    );
  }, [lastSeatUpdate, id]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    setActionLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await eventService.registerForEvent(id);
      setIsRegistered(true);
      setEvent((prev) => (prev ? { ...prev, availableSeats: res.availableSeats } : prev));
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    setActionLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await eventService.cancelRegistration(id);
      setIsRegistered(false);
      if (res.availableSeats !== undefined) {
        setEvent((prev) => (prev ? { ...prev, availableSeats: res.availableSeats } : prev));
      }
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setActionLoading(false);
    }
  };

  const deadlinePassed = event ? new Date(event.registrationDeadline) < new Date() : false;
  const isFull = event ? event.availableSeats <= 0 : false;
  const bookedSeats = event ? Math.max(0, event.capacity - event.availableSeats) : 0;
  const fillPercent = event?.capacity > 0 ? Math.round((bookedSeats / event.capacity) * 100) : 0;

  const body = loading ? (
    <LoadingSpinner label="Loading event details..." />
  ) : !event ? (
    <div className="glass-card p-8 text-center">
      <p className="text-rose-300">{feedback.text || 'Event not found.'}</p>
      <Link to="/events" className="btn-secondary mt-4">
        Back to Events
      </Link>
    </div>
  ) : (
    <div className="space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#94A3B8] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore Events
      </Link>

      {feedback.text && (
        <div
          className={`flex items-center gap-2.5 rounded-xl border p-4 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="glass-card overflow-hidden">
            <div className="relative h-64 w-full bg-[#161F36]">
              {event.image ? (
                <img src={event.image} alt={event.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#7C5CFC]/25 to-[#22D3EE]/15">
                  <Sparkles className="h-12 w-12 text-[#22D3EE]" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/40 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6">
                <div className="mb-2.5 flex flex-wrap gap-2">
                  <Badge variant="purple">{event.category}</Badge>
                  <Badge variant="cyan">{event.difficulty}</Badge>
                  <Badge variant="slate">{event.mode}</Badge>
                  <Badge variant={event.price > 0 ? 'amber' : 'emerald'}>
                    {formatPrice(event.price)}
                  </Badge>
                </div>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {event.title}
                </h1>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
                  About this event
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#F8FAFC]/90">
                  {event.description}
                </p>
              </div>

              {event.requiredSkills?.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Skills Covered
                  </h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {event.requiredSkills.map((skill) => (
                      <Badge key={skill} variant="purple">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {event.learningOutcomes?.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
                    What You Will Learn
                  </h2>
                  <ul className="mt-2.5 space-y-2">
                    {event.learningOutcomes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#F8FAFC]/90">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {event.prerequisites?.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Prerequisites
                  </h2>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#94A3B8]">
                    {event.prerequisites.map((pre) => (
                      <li key={pre}>{pre}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Registration & Organizer Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#F8FAFC]">Live Seat Availability</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                Real-Time
              </span>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                  {event.availableSeats}
                </span>
                <span className="text-xs text-[#94A3B8]">of {event.capacity} seats left</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C5CFC] to-[#22D3EE] transition-all duration-300"
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-white/[0.07] pt-4 text-sm text-[#94A3B8]">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-[#7C5CFC]" />
                <span>{formatDate(event.date)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[#22D3EE]" />
                <span>
                  {event.startTime} – {event.endTime}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-emerald-400" />
                <span>{event.location}</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-amber-300" />
                <span>Register by {formatDate(event.registrationDeadline)}</span>
              </div>
            </div>

            <div className="pt-2">
              {isRegistered ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-sm font-semibold text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    Seat Reserved
                  </div>
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={actionLoading}
                    className="btn-secondary w-full border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
                  >
                    <XCircle className="h-4 w-4" />
                    {actionLoading ? 'Cancelling...' : 'Cancel Registration'}
                  </button>
                </div>
              ) : deadlinePassed ? (
                <button type="button" disabled className="btn-secondary w-full">
                  Registration Deadline Passed
                </button>
              ) : isFull ? (
                <button type="button" disabled className="btn-secondary w-full">
                  Event Sold Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRegister}
                  disabled={actionLoading}
                  className="btn-primary w-full py-3"
                >
                  {actionLoading
                    ? 'Reserving Seat...'
                    : isAuthenticated
                      ? 'Reserve My Seat'
                      : 'Sign In to Register'}
                </button>
              )}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Hosted By
            </h3>
            <div className="mt-3 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C5CFC]/20 text-[#A78BFA]">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#F8FAFC]">
                  {event.organizer?.name || 'Skillora Organizer'}
                </p>
                {event.organizer?.organization && (
                  <p className="text-xs text-[#22D3EE]">{event.organizer.organization}</p>
                )}
                {event.organizer?.bio && (
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                    {event.organizer.bio}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout title="Event Details" subtitle="Live schedule, skills, and seat booking.">
        {body}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">{body}</main>
      <Footer />
    </div>
  );
}

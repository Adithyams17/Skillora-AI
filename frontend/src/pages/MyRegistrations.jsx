import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, XCircle, ArrowUpRight } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import { eventService } from '../services/eventService';
import { formatDate } from '../utils/constants';

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('confirmed');
  const [cancellingId, setCancellingId] = useState(null);

  const loadRegistrations = async () => {
    try {
      const data = await eventService.getMyRegistrations();
      setRegistrations(data.registrations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const handleCancel = async (eventId) => {
    setCancellingId(eventId);
    try {
      await eventService.cancelRegistration(eventId);
      await loadRegistrations();
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = registrations.filter((r) => (filter === 'all' ? true : r.status === filter));

  return (
    <DashboardLayout
      title="My Registrations"
      subtitle="Manage your confirmed workshops, upcoming schedule, and cancellations."
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { key: 'confirmed', label: 'Confirmed' },
          { key: 'cancelled', label: 'Cancelled' },
          { key: 'all', label: 'All History' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              filter === tab.key
                ? 'bg-[#7C5CFC] text-white shadow-glow'
                : 'border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your registrations..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No registrations in this view"
          description="Explore upcoming workshops and bootcamps to reserve your seat."
          action={
            <Link to="/events" className="btn-primary">
              Explore Events
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((reg) => {
            const ev = reg.event;
            if (!ev) return null;
            return (
              <div key={reg._id} className="glass-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={reg.status === 'confirmed' ? 'emerald' : 'rose'}>
                      {reg.status}
                    </Badge>
                    <span className="text-xs text-[#94A3B8]">
                      Booked {formatDate(reg.registrationDate)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#F8FAFC]">
                    {ev.title}
                  </h3>
                  <div className="mt-2.5 space-y-1.5 text-xs text-[#94A3B8]">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#7C5CFC]" />
                      {formatDate(ev.date)} • {ev.startTime} – {ev.endTime}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
                      {ev.location} ({ev.mode})
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <Link
                    to={`/events/${ev._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] hover:underline"
                  >
                    Event Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  {reg.status === 'confirmed' && (
                    <button
                      type="button"
                      disabled={cancellingId === ev._id}
                      onClick={() => handleCancel(ev._id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-300 hover:text-rose-200 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === ev._id ? 'Cancelling...' : 'Cancel Seat'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { Search, SlidersHorizontal, Radio, ChevronLeft, ChevronRight, CalendarX2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import DashboardLayout from '../components/layout/DashboardLayout';
import EventCard from '../components/events/EventCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { eventService } from '../services/eventService';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { EVENT_CATEGORIES, EVENT_DIFFICULTIES, EVENT_MODES } from '../utils/constants';

export default function ExploreEvents() {
  const { isAuthenticated } = useAuth();
  const { lastSeatUpdate } = useSocket();

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [liveNotice, setLiveNotice] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    difficulty: 'all',
    mode: 'all',
    dateFrom: '',
    isFree: 'all',
    sort: 'date_asc',
    page: 1,
  });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        limit: 9,
        page: filters.page,
        sort: filters.sort,
      };
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.category !== 'all') params.category = filters.category;
      if (filters.difficulty !== 'all') params.difficulty = filters.difficulty;
      if (filters.mode !== 'all') params.mode = filters.mode;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.isFree !== 'all') params.isFree = filters.isFree;

      const data = await eventService.getEvents(params);
      setEvents(data.events || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchEvents, 200);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  // Real-time Socket.IO seat count synchronization
  useEffect(() => {
    if (!lastSeatUpdate) return;
    setEvents((prev) =>
      prev.map((ev) =>
        ev._id === lastSeatUpdate.eventId
          ? { ...ev, availableSeats: lastSeatUpdate.availableSeats, capacity: lastSeatUpdate.capacity }
          : ev
      )
    );
    if (lastSeatUpdate.title) {
      setLiveNotice(
        `Live update: "${lastSeatUpdate.title}" now has ${lastSeatUpdate.availableSeats} seat(s) available.`
      );
      const t = setTimeout(() => setLiveNotice(''), 5000);
      return () => clearTimeout(t);
    }
  }, [lastSeatUpdate]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      difficulty: 'all',
      mode: 'all',
      dateFrom: '',
      isFree: 'all',
      sort: 'date_asc',
      page: 1,
    });
  };

  const content = (
    <div className="space-y-6">
      {liveNotice && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-4 py-2.5 text-xs font-medium text-[#22D3EE]">
          <Radio className="h-4 w-4 animate-pulse" />
          <span>{liveNotice}</span>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="glass-card p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search title, topic, or skill..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="input-field md:col-span-2"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.difficulty}
            onChange={(e) => updateFilter('difficulty', e.target.value)}
            className="input-field md:col-span-2"
            aria-label="Filter by difficulty"
          >
            <option value="all">All Levels</option>
            {EVENT_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={filters.mode}
            onChange={(e) => updateFilter('mode', e.target.value)}
            className="input-field md:col-span-2"
            aria-label="Filter by format"
          >
            <option value="all">All Formats</option>
            {EVENT_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input-field md:col-span-2"
            aria-label="Sort events"
          >
            <option value="date_asc">Soonest First</option>
            <option value="popular">Most Popular</option>
            <option value="seats_desc">Most Seats</option>
            <option value="newest">Recently Added</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#7C5CFC]" />
              From date:
            </span>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => updateFilter('dateFrom', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B1020] px-2.5 py-1 text-xs text-[#F8FAFC]"
            />
            <select
              value={filters.isFree}
              onChange={(e) => updateFilter('isFree', e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0B1020] px-2.5 py-1 text-xs text-[#F8FAFC]"
            >
              <option value="all">Free & Paid</option>
              <option value="true">Free Only</option>
              <option value="false">Paid Only</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
            <span>{pagination.total} events found</span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#22D3EE] hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <LoadingSpinner label="Fetching live events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No matching events found"
          description="Try broadening your search keywords or clearing some category and date filters."
          action={
            <button type="button" onClick={resetFilters} className="btn-secondary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <span className="text-xs text-[#94A3B8]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout
        title="Explore Technology Events"
        subtitle="Filter workshops, bootcamps, and conferences with real-time seat updates."
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">
            Explore Technology Events
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Discover live workshops, bootcamps, and AI sessions tailored to modern engineering careers.
          </p>
        </div>
        {content}
      </main>
      <Footer />
    </div>
  );
}

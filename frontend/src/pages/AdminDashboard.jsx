import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Users, Calendar, ShieldCheck, Ticket, Trash2, Check, XCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import { analyticsService } from '../services/analyticsService';
import { formatDate } from '../utils/constants';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [anaRes, usrRes, evtRes] = await Promise.all([
        analyticsService.getAdminAnalytics(),
        analyticsService.getAdminUsers({ limit: 30 }),
        analyticsService.getAdminEvents({ limit: 30 }),
      ]);
      setAnalytics(anaRes);
      setUsers(usrRes.users || []);
      setEvents(evtRes.events || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUserActive = async (u) => {
    await analyticsService.updateAdminUser(u._id, { isActive: !u.isActive });
    await loadAll();
  };

  const handleRoleChange = async (u, role) => {
    await analyticsService.updateAdminUser(u._id, { role });
    await loadAll();
  };

  const handleEventStatus = async (evId, status) => {
    await analyticsService.updateAdminEventStatus(evId, status);
    await loadAll();
  };

  const handleDeleteEvent = async (evId) => {
    if (!window.confirm('Permanently remove this event?')) return;
    await analyticsService.deleteAdminEvent(evId);
    await loadAll();
  };

  const summary = analytics?.summary || {};

  return (
    <DashboardLayout
      title="Administrator Console"
      subtitle="Platform analytics, user governance, and event moderation."
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { key: 'overview', label: 'Platform Analytics' },
          { key: 'users', label: `Users (${users.length})` },
          { key: 'events', label: `Events (${events.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              tab === t.key
                ? 'bg-[#7C5CFC] text-white shadow-glow'
                : 'border border-white/10 bg-white/[0.03] text-[#94A3B8] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin console..." />
      ) : tab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Users</span>
                <Users className="h-4 w-4 text-[#7C5CFC]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.totalUsers || 0}</p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                {summary.totalAttendees || 0} attendees • {summary.totalOrganizers || 0} organizers
              </p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Events</span>
                <Calendar className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.totalEvents || 0}</p>
              <p className="mt-1 text-xs text-emerald-300">
                {summary.publishedEvents || 0} published
              </p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Registrations</span>
                <Ticket className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">
                {summary.totalRegistrations || 0}
              </p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Pending Moderation</span>
                <ShieldCheck className="h-4 w-4 text-amber-300" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.pendingEvents || 0}</p>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="mb-4 font-display text-base font-bold">
              Events & Registrations by Domain
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.categoryBreakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="category" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#11182B',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="events" name="Events" fill="#7C5CFC" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="registrations"
                    name="Registrations"
                    fill="#22D3EE"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : tab === 'users' ? (
        <div className="glass-card overflow-x-auto p-6">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] text-xs uppercase text-[#94A3B8]">
              <tr>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 pr-4 font-medium text-[#F8FAFC]">{u.name}</td>
                  <td className="py-3 pr-4 text-[#94A3B8]">{u.email}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      className="rounded-lg border border-white/10 bg-[#0B1020] px-2.5 py-1 text-xs"
                    >
                      <option value="attendee">attendee</option>
                      <option value="organizer">organizer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={u.isActive ? 'emerald' : 'rose'}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleUserActive(u)}
                      className="text-xs font-semibold text-[#22D3EE] hover:underline"
                    >
                      {u.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass-card overflow-x-auto p-6">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] text-xs uppercase text-[#94A3B8]">
              <tr>
                <th className="py-3 pr-4">Event</th>
                <th className="py-3 pr-4">Organizer</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td className="py-3 pr-4 font-medium text-[#F8FAFC]">{ev.title}</td>
                  <td className="py-3 pr-4 text-[#94A3B8]">{ev.organizer?.name || '—'}</td>
                  <td className="py-3 pr-4 text-[#94A3B8]">{formatDate(ev.date)}</td>
                  <td className="py-3 pr-4">
                    <Badge
                      variant={
                        ev.status === 'published'
                          ? 'emerald'
                          : ev.status === 'rejected'
                            ? 'rose'
                            : 'amber'
                      }
                    >
                      {ev.status}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEventStatus(ev._id, 'published')}
                        className="rounded-lg border border-emerald-500/30 p-1.5 text-emerald-300 hover:bg-emerald-500/10"
                        title="Approve / Publish"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEventStatus(ev._id, 'rejected')}
                        className="rounded-lg border border-amber-500/30 p-1.5 text-amber-300 hover:bg-amber-500/10"
                        title="Reject"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/10"
                        title="Remove Event"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}

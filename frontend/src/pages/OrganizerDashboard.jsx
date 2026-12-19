import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { Calendar, Users, Ticket, Gauge, Plus } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import { analyticsService } from '../services/analyticsService';

export default function OrganizerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService
      .getOrganizerAnalytics()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {
    totalEvents: 0,
    totalRegistrations: 0,
    totalAttendees: 0,
    avgSeatUtilization: 0,
  };

  return (
    <DashboardLayout
      title="Organizer Analytics"
      subtitle="Monitor registrations, event popularity, and live seat utilization."
    >
      {loading ? (
        <LoadingSpinner label="Crunching organizer analytics..." />
      ) : (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Link to="/organizer/events" className="btn-primary">
              <Plus className="h-4 w-4" />
              Create / Manage Events
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Events Created</span>
                <Calendar className="h-4 w-4 text-[#7C5CFC]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.totalEvents}</p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Total Registrations</span>
                <Ticket className="h-4 w-4 text-[#22D3EE]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.totalRegistrations}</p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Unique Attendees</span>
                <Users className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.totalAttendees}</p>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Avg Seat Utilization</span>
                <Gauge className="h-4 w-4 text-amber-300" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold">{summary.avgSeatUtilization}%</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-card p-6">
              <h2 className="mb-4 font-display text-base font-bold">
                Event Popularity (Booked vs Available)
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.eventPerformance || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="title" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#11182B',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                      }}
                    />
                    <Bar dataKey="booked" name="Booked Seats" fill="#7C5CFC" radius={[4, 4, 0, 0]} />
                    <Bar
                      dataKey="availableSeats"
                      name="Available Seats"
                      fill="#22D3EE"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="mb-4 font-display text-base font-bold">Registration Trends</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.registrationTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#11182B',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="registrations"
                      stroke="#22D3EE"
                      fill="#22D3EE"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="mb-4 font-display text-base font-bold">Event Utilization Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/[0.08] text-xs uppercase text-[#94A3B8]">
                  <tr>
                    <th className="py-3 pr-4">Event</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Booked / Cap</th>
                    <th className="py-3 pr-4">Utilization</th>
                    <th className="py-3">Views</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {(data?.eventPerformance || []).map((ev) => (
                    <tr key={ev._id}>
                      <td className="py-3 pr-4 font-medium text-[#F8FAFC]">{ev.fullTitle}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="purple">{ev.category}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-[#94A3B8]">
                        {ev.booked} / {ev.capacity}
                      </td>
                      <td className="py-3 pr-4 text-[#22D3EE]">{ev.utilization}%</td>
                      <td className="py-3 text-[#94A3B8]">{ev.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

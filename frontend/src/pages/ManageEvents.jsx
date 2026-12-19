import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users, X, CheckCircle2, AlertCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import { eventService } from '../services/eventService';
import {
  EVENT_CATEGORIES,
  EVENT_DIFFICULTIES,
  EVENT_MODES,
  formatDate,
} from '../utils/constants';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Artificial Intelligence',
  requiredSkills: '',
  prerequisites: '',
  learningOutcomes: '',
  difficulty: 'Intermediate',
  date: '',
  startTime: '10:00',
  endTime: '13:00',
  location: 'Online Live Room',
  mode: 'Online',
  capacity: 50,
  registrationDeadline: '',
  price: 0,
  image: '',
};

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [attendeesModal, setAttendeesModal] = useState({ open: false, event: null, list: [] });

  const loadMyEvents = async () => {
    setLoading(true);
    try {
      const res = await eventService.getEvents({ organizer: 'me', status: 'all', limit: 50 });
      setEvents(res.events || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyEvents();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const deadline = new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10);
    setForm({ ...EMPTY_FORM, date: nextWeek, registrationDeadline: deadline });
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev._id);
    setForm({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'Artificial Intelligence',
      requiredSkills: (ev.requiredSkills || []).join(', '),
      prerequisites: (ev.prerequisites || []).join(', '),
      learningOutcomes: (ev.learningOutcomes || []).join(', '),
      difficulty: ev.difficulty || 'Intermediate',
      date: ev.date ? new Date(ev.date).toISOString().slice(0, 10) : '',
      startTime: ev.startTime || '10:00',
      endTime: ev.endTime || '13:00',
      location: ev.location || '',
      mode: ev.mode || 'Online',
      capacity: ev.capacity || 50,
      registrationDeadline: ev.registrationDeadline
        ? new Date(ev.registrationDeadline).toISOString().slice(0, 10)
        : '',
      price: ev.price || 0,
      image: ev.image || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });

    const splitList = (val) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const payload = {
      ...form,
      capacity: Number(form.capacity),
      price: Number(form.price),
      requiredSkills: splitList(form.requiredSkills),
      prerequisites: splitList(form.prerequisites),
      learningOutcomes: splitList(form.learningOutcomes),
    };

    try {
      if (editingId) {
        await eventService.updateEvent(editingId, payload);
        setFeedback({ type: 'success', text: 'Event updated successfully.' });
      } else {
        await eventService.createEvent(payload);
        setFeedback({ type: 'success', text: 'New event created and published!' });
      }
      setModalOpen(false);
      await loadMyEvents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event and all its registrations?')) return;
    try {
      await eventService.deleteEvent(id);
      setFeedback({ type: 'success', text: 'Event deleted.' });
      await loadMyEvents();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const viewAttendees = async (ev) => {
    try {
      const res = await eventService.getEventAttendees(ev._id);
      setAttendeesModal({ open: true, event: res.event, list: res.attendees || [] });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <DashboardLayout
      title="Manage Events"
      subtitle="Create workshops, edit schedules, and inspect registered attendees."
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#94A3B8]">{events.length} event(s) managed by you</p>
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create New Event
          </button>
        </div>

        {feedback.text && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-3.5 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading your events..." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {events.map((ev) => (
              <div key={ev._id} className="glass-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="purple">{ev.category}</Badge>
                    <Badge variant={ev.status === 'published' ? 'emerald' : 'amber'}>
                      {ev.status}
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#F8FAFC]">
                    {ev.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {formatDate(ev.date)} • {ev.startTime}–{ev.endTime} • {ev.mode}
                  </p>
                  <p className="mt-2 text-xs text-[#22D3EE]">
                    {ev.availableSeats} / {ev.capacity} seats available
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
                  <button
                    type="button"
                    onClick={() => viewAttendees(ev)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Attendees
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(ev)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev._id)}
                    className="btn-secondary px-3 py-1.5 text-xs border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {editingId ? 'Edit Event' : 'Create New Event'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#94A3B8]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Event Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={20}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Difficulty</label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                    className="input-field"
                  >
                    {EVENT_DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Mode</label>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="input-field"
                  >
                    {EVENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Event Date</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Start Time</label>
                  <input
                    type="text"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">End Time</label>
                  <input
                    type="text"
                    required
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Reg. Deadline</label>
                  <input
                    type="date"
                    required
                    value={form.registrationDeadline}
                    onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Location / Link</label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#94A3B8]">Price (0 = Free)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.requiredSkills}
                  onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                  placeholder="Python, RAG, Vector Databases"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#94A3B8]">
                  Learning Outcomes (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.learningOutcomes}
                  onChange={(e) => setForm({ ...form, learningOutcomes: e.target.value })}
                  placeholder="Build an AI agent, Deploy to production"
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Saving...' : editingId ? 'Update Event' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendees Modal */}
      {attendeesModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card max-h-[80vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold">Registered Attendees</h2>
                <p className="text-xs text-[#94A3B8]">{attendeesModal.event?.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setAttendeesModal({ open: false, event: null, list: [] })}
                className="text-[#94A3B8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {attendeesModal.list.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">No confirmed attendees yet.</p>
            ) : (
              <div className="space-y-3">
                {attendeesModal.list.map((reg) => (
                  <div
                    key={reg._id}
                    className="rounded-xl border border-white/[0.08] bg-[#0B1020]/60 p-3.5"
                  >
                    <p className="text-sm font-semibold text-[#F8FAFC]">{reg.user?.name}</p>
                    <p className="text-xs text-[#94A3B8]">{reg.user?.email}</p>
                    <p className="mt-1 text-xs text-[#22D3EE]">
                      {reg.user?.experienceLevel} • Goal: {reg.user?.careerGoal || 'General'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

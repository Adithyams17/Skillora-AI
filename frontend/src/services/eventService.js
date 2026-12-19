import api from './api';

export const eventService = {
  async getPublicStats() {
    const { data } = await api.get('/events/meta/stats');
    return data;
  },
  async getEvents(params = {}) {
    const { data } = await api.get('/events', { params });
    return data;
  },
  async getEventById(id) {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },
  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data;
  },
  async updateEvent(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data;
  },
  async deleteEvent(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data;
  },
  async getEventAttendees(id) {
    const { data } = await api.get(`/events/${id}/attendees`);
    return data;
  },
  async registerForEvent(eventId) {
    const { data } = await api.post(`/registrations/${eventId}`);
    return data;
  },
  async cancelRegistration(eventId) {
    const { data } = await api.delete(`/registrations/${eventId}`);
    return data;
  },
  async getMyRegistrations() {
    const { data } = await api.get('/registrations/my');
    return data;
  },
};

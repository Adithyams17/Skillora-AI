import api from './api';

export const analyticsService = {
  async getOrganizerAnalytics() {
    const { data } = await api.get('/analytics/organizer');
    return data;
  },
  async getAdminAnalytics() {
    const { data } = await api.get('/analytics/admin');
    return data;
  },
  async getAdminUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async updateAdminUser(id, payload) {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  },
  async getAdminEvents(params = {}) {
    const { data } = await api.get('/admin/events', { params });
    return data;
  },
  async updateAdminEventStatus(id, status) {
    const { data } = await api.patch(`/admin/events/${id}/status`, { status });
    return data;
  },
  async deleteAdminEvent(id) {
    const { data } = await api.delete(`/admin/events/${id}`);
    return data;
  },
};

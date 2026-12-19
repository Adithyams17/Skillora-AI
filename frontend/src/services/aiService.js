import api from './api';

export const aiService = {
  async getRecommendations(refresh = false) {
    const { data } = await api.get('/ai/recommendations', {
      params: refresh ? { refresh: 'true' } : {},
    });
    return data;
  },
  async getSkillProfile() {
    const { data } = await api.get('/ai/skill-profile');
    return data;
  },
  async analyzeSkillGap(payload) {
    const { data } = await api.post('/ai/skill-gap-analysis', payload);
    return data;
  },
  async generateRoadmap(payload) {
    const { data } = await api.post('/ai/career-roadmap', payload);
    return data;
  },
  async toggleChecklistItem(payload) {
    const { data } = await api.patch('/ai/career-roadmap/checklist', payload);
    return data;
  },
};

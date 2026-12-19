export const EVENT_CATEGORIES = [
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'DevOps',
  'App Development',
  'Blockchain',
  'Programming',
];

export const EVENT_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
export const EVENT_MODES = ['Online', 'Offline', 'Hybrid'];
export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const TARGET_ROLES = [
  'Full Stack Developer',
  'AI Engineer',
  'Data Scientist',
  'Backend Developer',
  'Frontend Developer',
  'Cloud Engineer',
  'Cybersecurity Analyst',
];

export function formatDate(dateStr) {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatPrice(price) {
  if (!price || Number(price) === 0) return 'Free';
  return `$${Number(price).toFixed(0)}`;
}

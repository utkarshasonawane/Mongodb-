export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'Artificial Intelligence',
  'Data Science',
  'Graphic Design',
  'Business',
  'Marketing',
  'Finance',
  'Communication',
  'Photography',
  'Video Editing',
];

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const PREFERRED_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Any'];

export const AVAILABILITY_OPTIONS = [
  'Weekdays Morning',
  'Weekdays Afternoon',
  'Evenings',
  'Weekends',
  'Flexible',
];

export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

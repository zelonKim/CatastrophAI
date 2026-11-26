export const calculatePercent = (current: number = 0, goal: number = 1) => {
  if (!goal || goal === 0) return 0;
  return Math.min(Math.round((current / goal) * 100), 100);
};

export function buildDayStats(attempts) {
  const byDay = new Map();
  attempts.forEach((attempt) => {
    const entry = byDay.get(attempt.dateKey) || [];
    entry.push(attempt);
    byDay.set(attempt.dateKey, entry);
  });
  return byDay;
}

export function computeStreak(attemptsByDay, goalSec, todayKey, getDateKey) {
  let streak = 0;
  const [year, month, day] = todayKey.split('-').map(Number);
  let currentDate = new Date(year, month - 1, day);
  while (true) {
    const dateKey = getDateKey(currentDate);
    const attempts = attemptsByDay.get(dateKey) || [];
    const best = attempts.reduce((max, attempt) => (attempt.durationSec > max ? attempt.durationSec : max), 0);
    if (best < goalSec) break;
    streak += 1;
    currentDate.setDate(currentDate.getDate() - 1);
  }
  return streak;
}

export function computeXp(attempts, base, bonus, step) {
  const totalXp = attempts.reduce(
    (sum, attempt) => sum + base + Math.floor(attempt.durationSec / 30) * bonus,
    0
  );
  const level = Math.max(1, Math.floor(totalXp / step) + 1);
  const xpBase = (level - 1) * step;
  const xpToNext = level * step;
  return {
    totalXp,
    level,
    xpProgress: totalXp - xpBase,
    xpRange: xpToNext - xpBase,
  };
}

export function buildAttemptKey(attempt) {
  return `${attempt.dateKey}|${attempt.timeValue}|${attempt.durationSec}|${attempt.preset}|${attempt.note}`;
}

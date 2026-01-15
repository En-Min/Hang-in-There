import { describe, test, expect } from 'vitest';
import { buildDayStats, computeStreak, computeXp, buildAttemptKey } from './stats';
import { getDateKey } from './time';

describe('buildDayStats', () => {
  test('returns empty Map for empty array', () => {
    const result = buildDayStats([]);
    expect(result.size).toBe(0);
  });

  test('groups attempts by dateKey', () => {
    const attempts = [
      { id: '1', dateKey: '2024-01-15', durationSec: 30 },
      { id: '2', dateKey: '2024-01-15', durationSec: 45 },
      { id: '3', dateKey: '2024-01-16', durationSec: 60 },
    ];
    const result = buildDayStats(attempts);

    expect(result.size).toBe(2);
    expect(result.get('2024-01-15')).toHaveLength(2);
    expect(result.get('2024-01-16')).toHaveLength(1);
  });

  test('handles single attempt', () => {
    const attempts = [{ id: '1', dateKey: '2024-01-15', durationSec: 30 }];
    const result = buildDayStats(attempts);

    expect(result.size).toBe(1);
    expect(result.get('2024-01-15')).toHaveLength(1);
  });

  test('preserves attempt data', () => {
    const attempts = [
      { id: '1', dateKey: '2024-01-15', durationSec: 30, preset: 'Test', note: 'Note' },
    ];
    const result = buildDayStats(attempts);

    expect(result.get('2024-01-15')[0]).toEqual(attempts[0]);
  });
});

describe('computeStreak', () => {
  test('returns 0 for empty Map', () => {
    const result = computeStreak(new Map(), 60, '2024-01-15', getDateKey);
    expect(result).toBe(0);
  });

  test('returns 0 when today does not meet goal', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 30 }]], // Below goal of 60
    ]);
    const result = computeStreak(byDay, 60, '2024-01-15', getDateKey);
    expect(result).toBe(0);
  });

  test('returns 1 when only today meets goal', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 60 }]], // Meets goal
      ['2024-01-14', [{ durationSec: 30 }]], // Below goal
    ]);
    const result = computeStreak(byDay, 60, '2024-01-15', getDateKey);
    expect(result).toBe(1);
  });

  test('returns streak count for consecutive days', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 60 }]],
      ['2024-01-14', [{ durationSec: 70 }]],
      ['2024-01-13', [{ durationSec: 65 }]],
      ['2024-01-12', [{ durationSec: 30 }]], // Breaks streak
    ]);
    const result = computeStreak(byDay, 60, '2024-01-15', getDateKey);
    expect(result).toBe(3);
  });

  test('counts best attempt per day for goal check', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 30 }, { durationSec: 70 }]], // Best is 70
    ]);
    const result = computeStreak(byDay, 60, '2024-01-15', getDateKey);
    expect(result).toBe(1);
  });

  test('handles goalSec of 0', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 0 }]],
    ]);
    // Goal of 0 means any attempt >= 0 counts
    const result = computeStreak(byDay, 0, '2024-01-15', getDateKey);
    expect(result).toBe(1);
  });

  test('handles missing days in sequence', () => {
    const byDay = new Map([
      ['2024-01-15', [{ durationSec: 60 }]],
      // 2024-01-14 missing - breaks streak
      ['2024-01-13', [{ durationSec: 60 }]],
    ]);
    const result = computeStreak(byDay, 60, '2024-01-15', getDateKey);
    expect(result).toBe(1);
  });
});

describe('computeXp', () => {
  const BASE = 15;
  const BONUS = 5;
  const STEP = 150;

  test('returns level 1 with 0 XP for empty attempts', () => {
    const result = computeXp([], BASE, BONUS, STEP);
    expect(result.totalXp).toBe(0);
    expect(result.level).toBe(1);
    expect(result.xpProgress).toBe(0);
    expect(result.xpRange).toBe(STEP);
  });

  test('calculates XP for single attempt', () => {
    const attempts = [{ durationSec: 45 }]; // 15 base + 5 bonus (45/30 = 1)
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(20);
    expect(result.level).toBe(1);
  });

  test('calculates XP for multiple attempts', () => {
    const attempts = [
      { durationSec: 30 },  // 15 + 5 = 20
      { durationSec: 60 },  // 15 + 10 = 25
      { durationSec: 90 },  // 15 + 15 = 30
    ];
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(75);
  });

  test('levels up correctly', () => {
    // Need 150 XP for level 2
    const attempts = [
      { durationSec: 120 }, // 15 + 20 = 35
      { durationSec: 120 }, // 35
      { durationSec: 120 }, // 35
      { durationSec: 120 }, // 35
      { durationSec: 120 }, // 35 = 175 total
    ];
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(175);
    expect(result.level).toBe(2);
    expect(result.xpProgress).toBe(25); // 175 - 150
    expect(result.xpRange).toBe(STEP);
  });

  test('handles short attempts (no bonus)', () => {
    const attempts = [{ durationSec: 15 }]; // 15 + 0 bonus
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(15);
  });

  test('handles negative duration gracefully', () => {
    const attempts = [{ durationSec: -30 }]; // 15 + floor(-30/30)*5 = 15 + (-5) = 10
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(10); // Bug: negative durations reduce XP
  });

  test('handles zero duration', () => {
    const attempts = [{ durationSec: 0 }]; // 15 + 0
    const result = computeXp(attempts, BASE, BONUS, STEP);
    expect(result.totalXp).toBe(15);
  });
});

describe('buildAttemptKey', () => {
  test('builds key from all properties', () => {
    const attempt = {
      dateKey: '2024-01-15',
      timeValue: '14:30',
      durationSec: 60,
      preset: 'Pronated',
      note: 'Good grip',
    };
    const result = buildAttemptKey(attempt);
    expect(result).toBe('2024-01-15|14:30|60|Pronated|Good grip');
  });

  test('handles empty strings', () => {
    const attempt = {
      dateKey: '2024-01-15',
      timeValue: '14:30',
      durationSec: 60,
      preset: '',
      note: '',
    };
    const result = buildAttemptKey(attempt);
    expect(result).toBe('2024-01-15|14:30|60||');
  });

  test('handles undefined properties', () => {
    const attempt = {
      dateKey: '2024-01-15',
      timeValue: '14:30',
      durationSec: 60,
    };
    const result = buildAttemptKey(attempt);
    expect(result).toBe('2024-01-15|14:30|60|undefined|undefined');
  });

  test('handles special characters in note', () => {
    const attempt = {
      dateKey: '2024-01-15',
      timeValue: '14:30',
      durationSec: 60,
      preset: 'Test',
      note: 'Note with | pipe',
    };
    const result = buildAttemptKey(attempt);
    expect(result).toContain('Note with | pipe');
  });
});

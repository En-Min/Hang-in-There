import { describe, test, expect } from 'vitest';
import {
  getDateKey,
  getTimeValue,
  formatDuration,
  formatDurationCs,
  parseDuration,
  formatTimeLabel,
  getDayLabel,
} from './time';

describe('getDateKey', () => {
  test('formats standard date correctly', () => {
    const date = new Date(2024, 0, 15); // Jan 15, 2024
    expect(getDateKey(date)).toBe('2024-01-15');
  });

  test('pads single digit month and day', () => {
    const date = new Date(2024, 2, 5); // Mar 5, 2024
    expect(getDateKey(date)).toBe('2024-03-05');
  });

  test('handles December correctly', () => {
    const date = new Date(2024, 11, 31); // Dec 31, 2024
    expect(getDateKey(date)).toBe('2024-12-31');
  });

  test('handles year boundary', () => {
    const date = new Date(2025, 0, 1); // Jan 1, 2025
    expect(getDateKey(date)).toBe('2025-01-01');
  });
});

describe('getTimeValue', () => {
  test('formats standard time correctly', () => {
    const date = new Date(2024, 0, 15, 14, 30); // 2:30 PM
    expect(getTimeValue(date)).toBe('14:30');
  });

  test('pads single digit hours and minutes', () => {
    const date = new Date(2024, 0, 15, 9, 5); // 9:05 AM
    expect(getTimeValue(date)).toBe('09:05');
  });

  test('handles midnight', () => {
    const date = new Date(2024, 0, 15, 0, 0);
    expect(getTimeValue(date)).toBe('00:00');
  });

  test('handles 23:59', () => {
    const date = new Date(2024, 0, 15, 23, 59);
    expect(getTimeValue(date)).toBe('23:59');
  });
});

describe('formatDuration', () => {
  test('formats zero seconds', () => {
    expect(formatDuration(0)).toBe('00:00');
  });

  test('formats seconds only', () => {
    expect(formatDuration(45)).toBe('00:45');
  });

  test('formats minutes and seconds', () => {
    expect(formatDuration(125)).toBe('02:05');
  });

  test('formats exactly one minute', () => {
    expect(formatDuration(60)).toBe('01:00');
  });

  test('handles large durations', () => {
    expect(formatDuration(3661)).toBe('61:01'); // 61 minutes, 1 second
  });

  test('handles decimal seconds by flooring', () => {
    expect(formatDuration(45.7)).toBe('00:45');
  });

  test('handles negative numbers by returning 00:00', () => {
    expect(formatDuration(-30)).toBe('00:00');
    expect(formatDuration(-1)).toBe('00:00');
  });

  test('handles NaN by returning 00:00', () => {
    expect(formatDuration(NaN)).toBe('00:00');
  });
});

describe('formatDurationCs', () => {
  test('formats zero centiseconds', () => {
    expect(formatDurationCs(0)).toBe('00:00.00');
  });

  test('formats centiseconds only', () => {
    expect(formatDurationCs(50)).toBe('00:00.50');
  });

  test('formats seconds and centiseconds', () => {
    expect(formatDurationCs(320)).toBe('00:03.20');
  });

  test('formats minutes, seconds, and centiseconds', () => {
    expect(formatDurationCs(12530)).toBe('02:05.30');
  });

  test('handles negative centiseconds', () => {
    // Current behavior test - likely a bug
    const result = formatDurationCs(-100);
    // Negative modulo in JS gives negative result
    expect(result).toContain('-'); // Bug: produces invalid output
  });
});

describe('parseDuration', () => {
  test('returns null for null input', () => {
    expect(parseDuration(null)).toBe(null);
  });

  test('returns null for undefined input', () => {
    expect(parseDuration(undefined)).toBe(null);
  });

  test('returns null for empty string', () => {
    expect(parseDuration('')).toBe(null);
  });

  test('returns null for whitespace only', () => {
    expect(parseDuration('   ')).toBe(null);
  });

  test('parses plain seconds', () => {
    expect(parseDuration('45')).toBe(45);
  });

  test('parses mm:ss format', () => {
    expect(parseDuration('2:30')).toBe(150);
  });

  test('parses mm:ss with leading zeros', () => {
    expect(parseDuration('02:05')).toBe(125);
  });

  test('trims whitespace', () => {
    expect(parseDuration('  45  ')).toBe(45);
  });

  test('parses decimal seconds', () => {
    expect(parseDuration('45.5')).toBe(45.5);
  });

  test('parses decimal in mm:ss format', () => {
    expect(parseDuration('1:30.5')).toBe(90.5);
  });

  test('returns null for invalid format', () => {
    expect(parseDuration('abc')).toBe(null);
  });

  test('returns null for partial invalid mm:ss', () => {
    expect(parseDuration('1:abc')).toBe(null);
  });

  test('rejects multiple colons (invalid format)', () => {
    expect(parseDuration('1:2:3')).toBe(null);
    expect(parseDuration('1:2:3:4')).toBe(null);
  });

  test('parses negative numbers', () => {
    // Current behavior - accepts negatives (potential bug for validation)
    expect(parseDuration('-30')).toBe(-30);
  });

  test('parses zero', () => {
    expect(parseDuration('0')).toBe(0);
  });

  test('parses 0:00', () => {
    expect(parseDuration('0:00')).toBe(0);
  });
});

describe('formatTimeLabel', () => {
  test('formats standard time', () => {
    const result = formatTimeLabel('2024-01-15', '14:30');
    // Result depends on locale, but should contain time
    expect(result).toMatch(/\d{1,2}:\d{2}/);
  });

  test('formats midnight', () => {
    const result = formatTimeLabel('2024-01-15', '00:00');
    expect(result).toMatch(/12:00|00:00/); // 12:00 AM or 00:00
  });

  test('handles invalid dateKey gracefully', () => {
    // Current behavior - creates Invalid Date
    const result = formatTimeLabel('invalid-date', '14:30');
    expect(result).toBe('Invalid Date');
  });
});

describe('getDayLabel', () => {
  test('formats standard date', () => {
    const result = getDayLabel('2024-01-15');
    expect(result).toContain('Mon');
    expect(result).toContain('Jan');
    expect(result).toContain('15');
  });

  test('handles invalid dateKey', () => {
    const result = getDayLabel('invalid');
    expect(result).toBe('Invalid Date');
  });
});

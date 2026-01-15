import { describe, test, expect } from 'vitest';
import { csvEscape, parseCsvLine, parseCsv, detectColumn } from './csv';

describe('csvEscape', () => {
  test('returns empty string for null', () => {
    expect(csvEscape(null)).toBe('');
  });

  test('returns empty string for undefined', () => {
    expect(csvEscape(undefined)).toBe('');
  });

  test('returns plain string as-is', () => {
    expect(csvEscape('hello')).toBe('hello');
  });

  test('converts numbers to strings', () => {
    expect(csvEscape(123)).toBe('123');
  });

  test('escapes commas with quotes', () => {
    expect(csvEscape('hello, world')).toBe('"hello, world"');
  });

  test('escapes quotes by doubling', () => {
    expect(csvEscape('say "hello"')).toBe('"say ""hello"""');
  });

  test('escapes newlines with quotes', () => {
    expect(csvEscape('line1\nline2')).toBe('"line1\nline2"');
  });

  test('handles multiple special characters', () => {
    expect(csvEscape('hello, "world"\nnew line')).toBe('"hello, ""world""\nnew line"');
  });

  test('handles empty string', () => {
    expect(csvEscape('')).toBe('');
  });

  test('converts boolean to string', () => {
    expect(csvEscape(true)).toBe('true');
    expect(csvEscape(false)).toBe('false');
  });
});

describe('parseCsvLine', () => {
  test('parses simple values', () => {
    expect(parseCsvLine('a,b,c')).toEqual(['a', 'b', 'c']);
  });

  test('handles empty string', () => {
    expect(parseCsvLine('')).toEqual(['']);
  });

  test('handles single value', () => {
    expect(parseCsvLine('hello')).toEqual(['hello']);
  });

  test('handles quoted values', () => {
    expect(parseCsvLine('"hello","world"')).toEqual(['hello', 'world']);
  });

  test('handles commas inside quotes', () => {
    expect(parseCsvLine('"hello, world",test')).toEqual(['hello, world', 'test']);
  });

  test('handles escaped quotes', () => {
    expect(parseCsvLine('"say ""hello"""')).toEqual(['say "hello"']);
  });

  test('handles empty values', () => {
    expect(parseCsvLine('a,,c')).toEqual(['a', '', 'c']);
  });

  test('handles trailing comma', () => {
    expect(parseCsvLine('a,b,')).toEqual(['a', 'b', '']);
  });

  test('handles leading comma', () => {
    expect(parseCsvLine(',a,b')).toEqual(['', 'a', 'b']);
  });

  test('handles newlines inside quotes', () => {
    expect(parseCsvLine('"line1\nline2",test')).toEqual(['line1\nline2', 'test']);
  });

  test('handles unclosed quotes', () => {
    // Current behavior: treats rest of line as part of value
    const result = parseCsvLine('"unclosed,value');
    expect(result).toEqual(['unclosed,value']);
  });

  test('handles mixed quoted and unquoted', () => {
    expect(parseCsvLine('plain,"quoted",plain2')).toEqual(['plain', 'quoted', 'plain2']);
  });
});

describe('parseCsv', () => {
  test('parses headers and rows', () => {
    const csv = 'name,age\nAlice,30\nBob,25';
    const result = parseCsv(csv);

    expect(result.headers).toEqual(['name', 'age']);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]).toEqual(['Alice', '30']);
    expect(result.rows[1]).toEqual(['Bob', '25']);
  });

  test('returns empty for empty string', () => {
    const result = parseCsv('');
    expect(result.headers).toEqual([]);
    expect(result.rows).toEqual([]);
  });

  test('handles only headers', () => {
    const result = parseCsv('name,age');
    expect(result.headers).toEqual(['name', 'age']);
    expect(result.rows).toEqual([]);
  });

  test('trims header whitespace', () => {
    const result = parseCsv('  name  ,  age  ');
    expect(result.headers).toEqual(['name', 'age']);
  });

  test('skips empty lines', () => {
    const csv = 'name,age\n\nAlice,30\n\n';
    const result = parseCsv(csv);

    expect(result.headers).toEqual(['name', 'age']);
    expect(result.rows).toHaveLength(1);
  });

  test('handles Windows line endings', () => {
    const csv = 'name,age\r\nAlice,30\r\nBob,25';
    const result = parseCsv(csv);

    expect(result.headers).toEqual(['name', 'age']);
    expect(result.rows).toHaveLength(2);
  });

  test('handles whitespace-only lines', () => {
    const csv = 'name,age\n   \nAlice,30';
    const result = parseCsv(csv);

    expect(result.rows).toHaveLength(1);
  });
});

describe('detectColumn', () => {
  test('finds matching column', () => {
    const headers = ['date', 'time', 'duration'];
    expect(detectColumn(headers, ['duration', 'time'])).toBe('duration');
  });

  test('returns null when no match', () => {
    const headers = ['date', 'time'];
    expect(detectColumn(headers, ['duration', 'seconds'])).toBe(null);
  });

  test('is case insensitive', () => {
    const headers = ['Date', 'TIME', 'Duration'];
    expect(detectColumn(headers, ['date', 'time'])).toBe('Date');
  });

  test('returns first matching candidate', () => {
    const headers = ['date', 'time', 'duration'];
    expect(detectColumn(headers, ['time', 'date'])).toBe('time');
  });

  test('handles empty headers', () => {
    expect(detectColumn([], ['date'])).toBe(null);
  });

  test('handles empty candidates', () => {
    expect(detectColumn(['date'], [])).toBe(null);
  });

  test('preserves original case in return value', () => {
    const headers = ['DATE', 'Time', 'DURATION'];
    expect(detectColumn(headers, ['date'])).toBe('DATE');
  });
});

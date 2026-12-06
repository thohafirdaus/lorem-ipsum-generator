import { describe, expect, it } from 'vitest';
import {
  clampCount,
  DEFAULT_SETTINGS,
  parseCountInput,
  parseSettings,
  settingsToQuery,
  type Settings,
} from './settings';

describe('parseCountInput', () => {
  it('falls back to the minimum for empty or invalid input', () => {
    expect(parseCountInput('')).toBe(1);
    expect(parseCountInput('abc')).toBe(1);
  });

  it('clamps values to the supported range', () => {
    expect(parseCountInput('0')).toBe(1);
    expect(parseCountInput('999')).toBe(500);
    expect(parseCountInput('42')).toBe(42);
  });
});

describe('clampCount', () => {
  it('normalizes non-finite numbers', () => {
    expect(clampCount(Number.NaN)).toBe(1);
  });
});

describe('parseSettings', () => {
  it('returns defaults without any input', () => {
    expect(parseSettings('')).toEqual(DEFAULT_SETTINGS);
  });

  it('reads and validates every URL param', () => {
    expect(
      parseSettings(
        '?type=sentences&count=999&format=html&length=long&start=0',
      ),
    ).toEqual({
      type: 'sentences',
      count: 500,
      format: 'html',
      sentenceLength: 'long',
      startWithLorem: false,
    });
  });

  it('ignores invalid URL values', () => {
    const settings = parseSettings(
      '?type=invalid&count=nope&format=xml&length=huge&start=maybe',
    );
    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it('uses stored values when the URL has none', () => {
    const stored: Partial<Settings> = {
      format: 'markdown',
      count: 7,
      startWithLorem: false,
    };
    expect(parseSettings('', stored)).toMatchObject({
      format: 'markdown',
      count: 7,
      startWithLorem: false,
    });
  });

  it('lets URL params override stored values', () => {
    const stored: Partial<Settings> = { format: 'markdown', count: 7 };
    expect(parseSettings('?format=html&count=2', stored)).toMatchObject({
      format: 'html',
      count: 2,
    });
  });
});

describe('settingsToQuery', () => {
  it('round-trips through parseSettings', () => {
    const settings: Settings = {
      type: 'sentences',
      count: 12,
      format: 'html',
      sentenceLength: 'short',
      startWithLorem: false,
    };
    expect(parseSettings(settingsToQuery(settings))).toEqual(settings);
  });
});

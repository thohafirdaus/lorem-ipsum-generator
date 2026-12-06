import type { GenType, OutputFormat, SentenceLength } from './lorem';

export interface Settings {
  type: GenType;
  count: number;
  format: OutputFormat;
  sentenceLength: SentenceLength;
  startWithLorem: boolean;
}

export const COUNT_MIN = 1;
export const COUNT_MAX = 500;
export const STORAGE_KEY = 'lorem-ipsum:settings:v1';

export const DEFAULT_SETTINGS: Settings = {
  type: 'paragraphs',
  count: 3,
  format: 'plain',
  sentenceLength: 'medium',
  startWithLorem: true,
};

const GEN_TYPES: readonly GenType[] = ['words', 'sentences', 'paragraphs'];
const FORMATS: readonly OutputFormat[] = ['plain', 'html', 'markdown'];
const SENTENCE_LENGTHS: readonly SentenceLength[] = ['short', 'medium', 'long'];

const isOneOf = <T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value);

export const clampCount = (value: number): number => {
  if (!Number.isFinite(value)) return COUNT_MIN;
  return Math.min(COUNT_MAX, Math.max(COUNT_MIN, Math.trunc(value)));
};

/** Parses a raw input value into a usable count, clamped to the supported range. */
export const parseCountInput = (raw: string): number => {
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? clampCount(parsed) : COUNT_MIN;
};

const parseBoolean = (value: string | null): boolean | null => {
  if (value === null) return null;
  if (['1', 'true', 'yes', 'on'].includes(value.toLowerCase())) return true;
  if (['0', 'false', 'no', 'off'].includes(value.toLowerCase())) return false;
  return null;
};

const normalizeStored = (stored?: Partial<Settings> | null): Settings => {
  const type = stored?.type;
  const count = stored?.count;
  const format = stored?.format;
  const sentenceLength = stored?.sentenceLength;
  const startWithLorem = stored?.startWithLorem;

  return {
    type: isOneOf(type, GEN_TYPES) ? type : DEFAULT_SETTINGS.type,
    count:
      typeof count === 'number' && Number.isFinite(count)
        ? clampCount(count)
        : DEFAULT_SETTINGS.count,
    format: isOneOf(format, FORMATS) ? format : DEFAULT_SETTINGS.format,
    sentenceLength: isOneOf(sentenceLength, SENTENCE_LENGTHS)
      ? sentenceLength
      : DEFAULT_SETTINGS.sentenceLength,
    startWithLorem:
      typeof startWithLorem === 'boolean'
        ? startWithLorem
        : DEFAULT_SETTINGS.startWithLorem,
  };
};

/**
 * Resolves settings with explicit URL params taking priority, then stored
 * values, then defaults. Unknown or malformed values are ignored per field.
 */
export const parseSettings = (
  search: string,
  stored?: Partial<Settings> | null,
): Settings => {
  const base = normalizeStored(stored);
  const params = new URLSearchParams(search);

  const type = params.get('type');
  const format = params.get('format');
  const length = params.get('length');
  const rawCount = params.get('count');
  const start = parseBoolean(params.get('start'));

  const parsedCount = rawCount === null ? Number.NaN : Number.parseInt(rawCount, 10);

  return {
    type: isOneOf(type, GEN_TYPES) ? type : base.type,
    count: Number.isFinite(parsedCount) ? clampCount(parsedCount) : base.count,
    format: isOneOf(format, FORMATS) ? format : base.format,
    sentenceLength: isOneOf(length, SENTENCE_LENGTHS)
      ? length
      : base.sentenceLength,
    startWithLorem: start ?? base.startWithLorem,
  };
};

export const settingsToQuery = (settings: Settings): string => {
  const params = new URLSearchParams();
  params.set('type', settings.type);
  params.set('count', String(settings.count));
  params.set('format', settings.format);
  params.set('length', settings.sentenceLength);
  params.set('start', settings.startWithLorem ? '1' : '0');
  return `?${params.toString()}`;
};

export const loadSettings = (): Settings => {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;

  let stored: Partial<Settings> | null = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    stored = raw ? (JSON.parse(raw) as Partial<Settings>) : null;
  } catch {
    // Private mode or corrupted JSON: fall back to URL/defaults.
  }

  return parseSettings(window.location.search, stored);
};

/** Persists settings and mirrors them in the URL so the view can be shared. */
export const saveSettings = (settings: Settings): void => {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable; the URL still carries the state.
  }

  const query = settingsToQuery(settings);
  if (window.location.search !== query) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query}${window.location.hash}`,
    );
  }
};

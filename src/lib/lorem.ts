export type GenType = 'words' | 'sentences' | 'paragraphs';
export type OutputFormat = 'plain' | 'html' | 'markdown';
export type SentenceLength = 'short' | 'medium' | 'long';

export type Rng = () => number;

export interface GenerateOptions {
  startWithLorem?: boolean;
  sentenceLength?: SentenceLength;
  rng?: Rng;
}

export interface GenerateTextOptions extends GenerateOptions {
  format?: OutputFormat;
}

/** Unique vocabulary. Duplicates would bias the random distribution. */
const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur',
  'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui',
  'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum',
] as const;

const CLASSIC_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet'] as const;
const CLASSIC_SENTENCE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

const SENTENCE_RANGES: Record<SentenceLength, readonly [number, number]> = {
  short: [4, 8],
  medium: [7, 14],
  long: [12, 22],
};

/**
 * Small, fast, seedable PRNG (mulberry32). Useful for reproducible output
 * and deterministic tests.
 */
export const createRng = (seed: number): Rng => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const normalizeCount = (count: number): number =>
  Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;

const randomInt = (min: number, max: number, rng: Rng): number =>
  min + Math.floor(rng() * (max - min + 1));

const pickWord = (rng: Rng): string =>
  LOREM_WORDS[Math.floor(rng() * LOREM_WORDS.length)];

const capitalize = (word: string): string =>
  word.charAt(0).toUpperCase() + word.slice(1);

const buildSentence = (targetLength: number, rng: Rng): string => {
  const words: string[] = [];

  while (words.length < targetLength) {
    let word = pickWord(rng);
    const previous = words[words.length - 1];

    // Avoid obvious "ut ut" repeats without rejecting too many samples.
    for (let attempt = 0; attempt < 3 && word === previous; attempt += 1) {
      word = pickWord(rng);
    }

    words.push(word);
  }

  // Add a comma to longer sentences so the output reads more naturally.
  const commaIndex =
    targetLength >= 6
      ? randomInt(
          Math.max(2, Math.round(targetLength * 0.35)),
          Math.min(targetLength - 2, Math.round(targetLength * 0.6)),
          rng,
        )
      : -1;

  const sentence = words
    .map((word, index) => {
      const capitalized = index === 0 ? capitalize(word) : word;
      return index === commaIndex ? `${capitalized},` : capitalized;
    })
    .join(' ');

  return `${sentence}.`;
};

export const generateWords = (
  count: number,
  options: GenerateOptions = {},
): string => {
  const total = normalizeCount(count);
  if (total === 0) return '';

  const rng = options.rng ?? Math.random;
  const words: string[] = [];

  if (options.startWithLorem) {
    words.push(...CLASSIC_WORDS.slice(0, total));
  }

  while (words.length < total) {
    words.push(pickWord(rng));
  }

  words[0] = capitalize(words[0]);
  return words.join(' ');
};

export const generateSentences = (
  count: number,
  options: GenerateOptions = {},
): string => {
  const total = normalizeCount(count);
  if (total === 0) return '';

  const rng = options.rng ?? Math.random;
  const [minLength, maxLength] =
    SENTENCE_RANGES[options.sentenceLength ?? 'medium'];
  const sentences: string[] = [];

  if (options.startWithLorem) {
    sentences.push(CLASSIC_SENTENCE);
  }

  while (sentences.length < total) {
    sentences.push(buildSentence(randomInt(minLength, maxLength, rng), rng));
  }

  return sentences.join(' ');
};

export const generateParagraphs = (
  count: number,
  options: GenerateOptions = {},
): string => {
  const total = normalizeCount(count);
  if (total === 0) return '';

  const rng = options.rng ?? Math.random;
  const [minLength, maxLength] =
    SENTENCE_RANGES[options.sentenceLength ?? 'medium'];
  const paragraphs: string[] = [];

  for (let index = 0; index < total; index += 1) {
    const sentenceCount = randomInt(3, 7, rng);
    const sentences: string[] = [];

    if (index === 0 && options.startWithLorem) {
      sentences.push(CLASSIC_SENTENCE);
    }

    while (sentences.length < sentenceCount) {
      sentences.push(buildSentence(randomInt(minLength, maxLength, rng), rng));
    }

    paragraphs.push(sentences.join(' '));
  }

  return paragraphs.join('\n\n');
};

const formatOutput = (
  text: string,
  type: GenType,
  format: OutputFormat,
): string => {
  if (!text || format !== 'html') return text;

  const blocks = type === 'paragraphs' ? text.split(/\n{2,}/) : [text];
  return blocks.map((block) => `<p>${block}</p>`).join('\n');
};

export const generateText = (
  type: GenType,
  count: number,
  options: GenerateTextOptions = {},
): string => {
  const { format = 'plain', ...generationOptions } = options;

  let text: string;
  switch (type) {
    case 'words':
      text = generateWords(count, generationOptions);
      break;
    case 'sentences':
      text = generateSentences(count, generationOptions);
      break;
    case 'paragraphs':
    default:
      text = generateParagraphs(count, generationOptions);
      break;
  }

  return formatOutput(text, type, format);
};

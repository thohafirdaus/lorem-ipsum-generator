import { describe, expect, it } from 'vitest';
import {
  createRng,
  generateParagraphs,
  generateSentences,
  generateText,
  generateWords,
} from './lorem';

const countSentences = (text: string): number =>
  (text.match(/[.!?](?:\s|$)/g) ?? []).length;

describe('generateWords', () => {
  it('returns the exact requested number of words', () => {
    const text = generateWords(25, { rng: createRng(1) });
    expect(text.split(' ')).toHaveLength(25);
  });

  it('starts with the classic opening when requested', () => {
    const text = generateWords(10, { startWithLorem: true, rng: createRng(1) });
    expect(text.startsWith('Lorem ipsum dolor sit amet')).toBe(true);
    expect(text.split(' ')).toHaveLength(10);
  });

  it('is deterministic for the same seed', () => {
    expect(generateWords(30, { rng: createRng(42) })).toBe(
      generateWords(30, { rng: createRng(42) }),
    );
  });

  it('returns an empty string for zero or invalid counts', () => {
    expect(generateWords(0)).toBe('');
    expect(generateWords(Number.NaN)).toBe('');
  });
});

describe('generateSentences', () => {
  it('returns the exact requested number of sentences', () => {
    const text = generateSentences(8, { rng: createRng(7) });
    expect(countSentences(text)).toBe(8);
  });

  it('uses the classic opening sentence verbatim', () => {
    const text = generateSentences(3, { startWithLorem: true, rng: createRng(3) });
    expect(text.startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit.')).toBe(true);
    expect(countSentences(text)).toBe(3);
  });

  it('stays within the selected sentence length bounds', () => {
    const text = generateSentences(40, {
      sentenceLength: 'short',
      rng: createRng(11),
    });
    const lengths = text
      .slice(0, -1)
      .split('. ')
      .map((sentence) => sentence.replace(',', '').split(' ').length);

    for (const length of lengths) {
      expect(length).toBeGreaterThanOrEqual(4);
      expect(length).toBeLessThanOrEqual(8);
    }
  });
});

describe('generateParagraphs', () => {
  it('returns the exact requested number of paragraphs', () => {
    const text = generateParagraphs(4, { rng: createRng(9) });
    expect(text.split('\n\n')).toHaveLength(4);
  });

  it('puts the classic opening at the start of the first paragraph', () => {
    const text = generateParagraphs(2, { startWithLorem: true, rng: createRng(5) });
    expect(text.split('\n\n')[0].startsWith('Lorem ipsum dolor sit amet,')).toBe(true);
  });
});

describe('generateText formatting', () => {
  it('wraps every paragraph in a <p> tag for HTML output', () => {
    const text = generateText('paragraphs', 3, {
      format: 'html',
      rng: createRng(2),
    });
    const paragraphs = text.split('\n');
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs.every((line) => line.startsWith('<p>') && line.endsWith('</p>'))).toBe(true);
  });

  it('wraps words and sentences in a single <p> tag for HTML output', () => {
    expect(generateText('words', 5, { format: 'html' })).toMatch(/^<p>.*<\/p>$/);
    expect(generateText('sentences', 2, { format: 'html' })).toMatch(/^<p>.*<\/p>$/);
  });

  it('keeps markdown and plain output as block-separated text', () => {
    const options = { format: 'plain' as const, rng: createRng(6) };
    const text = generateText('paragraphs', 2, options);
    expect(text).not.toContain('<p>');
    expect(text.split('\n\n')).toHaveLength(2);
  });
});

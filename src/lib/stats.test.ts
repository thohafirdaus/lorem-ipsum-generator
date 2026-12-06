import { describe, expect, it } from 'vitest';
import { getTextStats } from './stats';

describe('getTextStats', () => {
  it('returns empty stats for blank text', () => {
    expect(getTextStats('   ')).toEqual({
      words: 0,
      characters: 0,
      paragraphs: 0,
      readingMinutes: 0,
    });
  });

  it('counts words and characters for plain text', () => {
    const stats = getTextStats('Lorem ipsum dolor sit amet.');
    expect(stats.words).toBe(5);
    expect(stats.characters).toBe(27);
    expect(stats.paragraphs).toBe(1);
    expect(stats.readingMinutes).toBe(1);
  });

  it('counts paragraphs separated by blank lines', () => {
    const stats = getTextStats('One two.\n\nThree four.\n\nFive six.');
    expect(stats.paragraphs).toBe(3);
  });

  it('ignores HTML tags when counting words and characters', () => {
    const stats = getTextStats('<p>Lorem ipsum.</p>\n<p>Dolor sit amet.</p>');
    expect(stats.words).toBe(5);
    expect(stats.paragraphs).toBe(2);
    expect(stats.characters).toBe(28);
  });

  it('estimates reading time at 200 words per minute', () => {
    const text = Array.from({ length: 450 }, (_, index) => `word${index}`).join(' ');
    expect(getTextStats(text).readingMinutes).toBe(3);
  });
});

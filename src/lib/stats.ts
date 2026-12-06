export interface TextStats {
  words: number;
  characters: number;
  paragraphs: number;
  readingMinutes: number;
}

const WORDS_PER_MINUTE = 200;

export const getTextStats = (text: string): TextStats => {
  const trimmed = text.trim();

  if (!trimmed) {
    return { words: 0, characters: 0, paragraphs: 0, readingMinutes: 0 };
  }

  const isHtml = /<p>/.test(trimmed);
  const plain = isHtml ? trimmed.replace(/<[^>]*>/g, ' ') : trimmed;

  const words = plain.match(/\S+/g)?.length ?? 0;
  const characters = plain.replace(/\s+/g, ' ').trim().length;
  const paragraphs = isHtml
    ? (trimmed.match(/<p>/g)?.length ?? 0)
    : trimmed.split(/\n{2,}/).filter((part) => part.trim()).length;

  return {
    words,
    characters,
    paragraphs,
    readingMinutes: words > 0 ? Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)) : 0,
  };
};

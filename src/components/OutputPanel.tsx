import { Check, Copy, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { GenType, OutputFormat } from '../lib/lorem';
import type { TextStats } from '../lib/stats';

const numberFormat = new Intl.NumberFormat('en-US');

interface OutputPanelProps {
  text: string;
  type: GenType;
  format: OutputFormat;
  stats: TextStats;
  copied: boolean;
  animationKey: string;
  reducedMotion: boolean | null;
  onCopy: () => void;
  onClear: () => void;
}

export function OutputPanel({
  text,
  type,
  format,
  stats,
  copied,
  animationKey,
  reducedMotion,
  onCopy,
  onClear,
}: OutputPanelProps) {
  const meta: string[] = [];

  if (type === 'paragraphs' && stats.paragraphs > 0) {
    meta.push(
      `${numberFormat.format(stats.paragraphs)} ${
        stats.paragraphs === 1 ? 'paragraph' : 'paragraphs'
      }`,
    );
  }

  meta.push(`${numberFormat.format(stats.words)} ${stats.words === 1 ? 'word' : 'words'}`);
  meta.push(`${numberFormat.format(stats.characters)} chars`);
  if (stats.readingMinutes > 0) {
    meta.push(`~${stats.readingMinutes} min read`);
  }

  return (
    <AnimatePresence mode="wait">
      {text && (
        <motion.div
          key={animationKey}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
          className="group overflow-hidden rounded-2xl border border-black/5 bg-[#fafafa]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 px-4 py-2.5">
            <span className="text-[11px] text-muted-foreground" title={meta.join(' · ')}>
              {meta.join(' · ')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCopy}
                aria-label={copied ? 'Copied' : 'Copy text to clipboard'}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/60 ${
                  copied
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-black/5 bg-white text-foreground hover:bg-[#f0f0f0]'
                }`}
              >
                {copied ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={onClear}
                className="flex items-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-[#4a4a4a] transition-all duration-200 hover:border-black/5 hover:bg-[#f0f0f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/60"
              >
                <X size={14} aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div
            role="region"
            aria-label="Generated lorem ipsum text"
            className="max-h-[460px] min-h-[200px] overflow-y-auto p-6 scrollbar-thin"
          >
            <div
              className={`whitespace-pre-wrap break-words text-[#333] ${
                format === 'html'
                  ? 'font-mono text-[13px] leading-relaxed'
                  : 'font-light text-[15px] leading-relaxed'
              }`}
            >
              {text}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

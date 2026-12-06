/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  AlignLeft,
  Check,
  Copy,
  FileText,
  RefreshCw,
  TriangleAlert,
  Type,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { generateWords, generateSentences, generateParagraphs } from './lib/lorem';
import { copyToClipboard } from './lib/clipboard';

type GenType = 'words' | 'sentences' | 'paragraphs';
type Toast = { kind: 'success' | 'error'; message: string };

const COUNT_MIN = 1;
const COUNT_MAX = 500;

const GEN_TYPES: Array<{ id: GenType; label: string; icon: LucideIcon }> = [
  { id: 'words', label: 'Words', icon: Type },
  { id: 'sentences', label: 'Sentences', icon: AlignLeft },
  { id: 'paragraphs', label: 'Paragraphs', icon: FileText },
];

const clampCount = (raw: string): number => {
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return COUNT_MIN;
  return Math.min(COUNT_MAX, Math.max(COUNT_MIN, parsed));
};

const generateText = (type: GenType, count: number): string => {
  switch (type) {
    case 'words':
      return generateWords(count);
    case 'sentences':
      return generateSentences(count);
    case 'paragraphs':
    default:
      return generateParagraphs(count);
  }
};

export default function App() {
  const prefersReducedMotion = useReducedMotion();

  const [type, setType] = useState<GenType>('paragraphs');
  const [countInput, setCountInput] = useState('3');
  const [generatedText, setGeneratedText] = useState(() =>
    generateText('paragraphs', 3),
  );
  const [generation, setGeneration] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((next: Toast) => {
    setToast(next);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const handleGenerate = useCallback(() => {
    const count = clampCount(countInput);
    setCountInput(String(count));
    setGeneratedText(generateText(type, count));
    setGeneration((value) => value + 1);
  }, [countInput, type]);

  const handleCopy = useCallback(async () => {
    if (!generatedText) return;

    const succeeded = await copyToClipboard(generatedText);
    showToast(
      succeeded
        ? { kind: 'success', message: 'Text copied to clipboard' }
        : { kind: 'error', message: 'Could not copy. Please select the text manually.' },
    );
  }, [generatedText, showToast]);

  const handleCountBlur = () => {
    setCountInput(String(clampCount(countInput)));
  };

  const handleTypeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !backward && event.key !== 'Home' && event.key !== 'End') return;

    event.preventDefault();
    const currentIndex = GEN_TYPES.findIndex((item) => item.id === type);
    let nextIndex = currentIndex;

    if (forward) nextIndex = (currentIndex + 1) % GEN_TYPES.length;
    if (backward) nextIndex = (currentIndex - 1 + GEN_TYPES.length) % GEN_TYPES.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = GEN_TYPES.length - 1;

    setType(GEN_TYPES[nextIndex].id);
    const radioButtons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="radio"]');
    radioButtons[nextIndex]?.focus();
  };

  const copied = toast?.kind === 'success';
  const buttonFocus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

  return (
    <div className="min-h-screen bg-canvas text-foreground font-sans p-4 md:p-8 flex flex-col items-center">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-2">Lorem Ipsum</h1>
          <p className="text-muted-foreground font-light italic">Generate placeholder text instantly</p>
        </header>

        <div className="bg-surface rounded-[24px] shadow-sm border border-black/5 p-6 md:p-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Type Selector */}
            <div className="space-y-3">
              <span
                id="generate-by-label"
                className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground block"
              >
                Generate By
              </span>
              <div
                role="radiogroup"
                aria-labelledby="generate-by-label"
                onKeyDown={handleTypeKeyDown}
                className="flex flex-col gap-2"
              >
                {GEN_TYPES.map((item) => {
                  const selected = type === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setType(item.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm ${buttonFocus} ${
                        selected
                          ? 'bg-foreground text-white shadow-md'
                          : 'bg-[#f0f0f0] hover:bg-[#e5e5e5] text-[#4a4a4a]'
                      }`}
                    >
                      <item.icon size={16} aria-hidden="true" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Count Input */}
            <div className="space-y-3 md:col-span-2">
              <label
                htmlFor="quantity"
                className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground block"
              >
                Quantity
              </label>
              <div className="flex gap-3">
                <input
                  id="quantity"
                  type="number"
                  inputMode="numeric"
                  min={COUNT_MIN}
                  max={COUNT_MAX}
                  value={countInput}
                  onChange={(event) => setCountInput(event.target.value)}
                  onBlur={handleCountBlur}
                  aria-describedby="quantity-hint"
                  className="flex-1 min-w-0 bg-[#f0f0f0] border border-transparent rounded-xl px-4 py-3 text-lg outline-none transition-all focus:border-black/10 focus:ring-2 focus:ring-black/15"
                />
                <button
                  type="button"
                  onClick={handleGenerate}
                  className={`bg-foreground text-white px-6 py-3 rounded-xl hover:bg-black/90 transition-all flex items-center gap-2 shadow-md active:scale-95 ${buttonFocus}`}
                >
                  <RefreshCw
                    key={generation}
                    size={18}
                    aria-hidden="true"
                    className={generation > 0 ? 'animate-spin-once' : undefined}
                  />
                  Generate
                </button>
              </div>
              <p id="quantity-hint" className="text-[10px] text-muted-foreground italic">
                Max {COUNT_MAX} units per generation · larger values are capped
              </p>
            </div>
          </div>

          {/* Output Area */}
          <AnimatePresence mode="wait">
            {generatedText && (
              <motion.div
                key={generation}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                className="group overflow-hidden rounded-2xl border border-black/5 bg-[#fafafa]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-black/5 px-4 py-2">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                    Output
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={copied ? 'Copied' : 'Copy text to clipboard'}
                    title="Copy to clipboard"
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-300 ${buttonFocus} ${
                      copied
                        ? 'bg-green-500 text-white'
                        : 'bg-white text-foreground hover:bg-[#f0f0f0] border border-black/5'
                    }`}
                  >
                    {copied ? (
                      <Check size={14} aria-hidden="true" />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div
                  role="region"
                  aria-label="Generated lorem ipsum text"
                  className="max-h-[460px] min-h-[200px] overflow-y-auto p-6 scrollbar-thin"
                >
                  <div className="whitespace-pre-wrap break-words leading-relaxed text-[#333] font-light">
                    {generatedText}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="text-center text-[11px] text-muted-foreground uppercase tracking-widest flex flex-col gap-2">
          <span>Built for speed & utility</span>
          <span className="normal-case tracking-normal">
            © {new Date().getFullYear()}{' '}
            <a
              href="https://sanguilmu.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors underline underline-offset-2"
            >
              Sangu Ilmu
            </a>
            . All rights reserved.
          </span>
        </footer>
      </motion.div>

      {/* Toast */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-2rem)]">
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm shadow-lg ${
                toast.kind === 'success' ? 'bg-foreground text-white' : 'bg-red-600 text-white'
              }`}
            >
              {toast.kind === 'success' ? (
                <Check size={16} aria-hidden="true" className="text-green-400" />
              ) : (
                <TriangleAlert size={16} aria-hidden="true" />
              )}
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .animate-spin-once {
          animation: spin 500ms ease-out;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #e5e5e5;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #d1d1d1;
        }
      `}</style>
    </div>
  );
}

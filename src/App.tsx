/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useReducedMotion, motion } from 'motion/react';
import {
  generateText,
  type OutputFormat,
  type SentenceLength,
} from './lib/lorem';
import { getTextStats } from './lib/stats';
import {
  COUNT_MAX,
  COUNT_MIN,
  loadSettings,
  parseCountInput,
  saveSettings,
  type Settings,
} from './lib/settings';
import { copyToClipboard } from './lib/clipboard';
import { useTheme } from './lib/useTheme';
import { TypeSelector } from './components/TypeSelector';
import { SegmentedControl, type SegmentedOption } from './components/SegmentedControl';
import { OutputPanel } from './components/OutputPanel';
import { ThemeToggle } from './components/ThemeToggle';
import { ActionBar } from './components/ActionBar';
import { Toast, type ToastMessage } from './components/Toast';

const FORMAT_OPTIONS: ReadonlyArray<SegmentedOption<OutputFormat>> = [
  { value: 'plain', label: 'Plain' },
  { value: 'html', label: 'HTML' },
  { value: 'markdown', label: 'Markdown' },
];

const LENGTH_OPTIONS: ReadonlyArray<SegmentedOption<SentenceLength>> = [
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' },
];

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggle: toggleTheme } = useTheme();

  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [countInput, setCountInput] = useState(() => String(settings.count));
  const [nonce, setNonce] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const count = parseCountInput(countInput);

  // Keep the persisted/URL count in sync with what is actually previewed.
  useEffect(() => {
    setSettings((previous) =>
      previous.count === count ? previous : { ...previous, count },
    );
  }, [count]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const text = useMemo(() => {
    if (cleared) return '';

    return generateText(settings.type, count, {
      format: settings.format,
      sentenceLength: settings.sentenceLength,
      startWithLorem: settings.startWithLorem,
    });
  }, [
    cleared,
    count,
    nonce,
    settings.format,
    settings.sentenceLength,
    settings.startWithLorem,
    settings.type,
  ]);

  const stats = useMemo(() => getTextStats(text), [text]);

  const showToast = useCallback((next: ToastMessage) => {
    setToast(next);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((previous) => ({ ...previous, ...patch }));
    setCleared(false);
  }, []);

  const handleGenerate = useCallback(() => {
    setCountInput(String(parseCountInput(countInput)));
    setNonce((value) => value + 1);
    setCleared(false);
  }, [countInput]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        handleGenerate();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGenerate]);

  const handleCountBlur = () => {
    setCountInput(String(parseCountInput(countInput)));
  };

  const handleCopy = useCallback(async () => {
    if (!text) return;

    const succeeded = await copyToClipboard(text);
    showToast(
      succeeded
        ? { kind: 'success', message: 'Text copied to clipboard' }
        : { kind: 'error', message: 'Could not copy. Please select the text manually.' },
    );
  }, [text, showToast]);

  const copied = toast?.kind === 'success';
  const ring =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

  return (
    <div className="min-h-screen bg-canvas text-foreground font-sans p-4 pb-28 md:p-8 flex flex-col items-center transition-colors duration-300">
      <motion.main
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        <div className="mb-6 flex justify-end">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>

        <header className="mb-10 text-center md:mb-12">
          <h1 className="font-display text-5xl md:text-6xl font-light tracking-tight mb-3">
            Lorem Ipsum
          </h1>
          <p className="text-[15px] font-light text-muted-foreground">
            Generate placeholder text instantly
          </p>
        </header>

        <div className="bg-surface rounded-[28px] shadow-card border border-line p-6 md:p-10 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TypeSelector
              value={settings.type}
              onChange={(type) => updateSettings({ type })}
            />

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
                  className="flex-1 min-w-0 bg-subtle border border-transparent rounded-xl px-4 py-3 text-lg text-foreground outline-none transition-all focus:border-line-strong focus:ring-2 focus:ring-foreground/20"
                />
                <button
                  type="button"
                  onClick={handleGenerate}
                  title="Regenerate (Ctrl/Cmd + Enter)"
                  className={`bg-foreground text-canvas px-6 py-3 rounded-xl hover:opacity-90 transition-all flex items-center gap-2 shadow-md active:scale-95 ${ring}`}
                >
                  <RefreshCw
                    key={nonce}
                    size={18}
                    aria-hidden="true"
                    className={nonce > 0 ? 'animate-spin-once' : undefined}
                  />
                  Generate
                </button>
              </div>
              <p id="quantity-hint" className="text-[10px] text-muted-foreground italic">
                Max {COUNT_MAX} units · Ctrl/⌘ + Enter to regenerate
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="mt-9 space-y-5 border-t border-line pt-7">
            <div className="grid gap-5 md:grid-cols-2">
              <SegmentedControl
                label="Output format"
                value={settings.format}
                options={FORMAT_OPTIONS}
                onChange={(format) => updateSettings({ format })}
              />
              <SegmentedControl
                label="Sentence length"
                value={settings.sentenceLength}
                options={LENGTH_OPTIONS}
                onChange={(sentenceLength) => updateSettings({ sentenceLength })}
                disabled={settings.type === 'words'}
                hint={
                  settings.type === 'words'
                    ? 'Only used for sentences and paragraphs'
                    : undefined
                }
              />
            </div>

            <label htmlFor="start-with-lorem" className="flex cursor-pointer select-none items-start gap-3">
              <input
                id="start-with-lorem"
                type="checkbox"
                checked={settings.startWithLorem}
                onChange={(event) =>
                  updateSettings({ startWithLorem: event.target.checked })
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-foreground"
              />
              <span className="text-sm leading-snug text-soft">
                Start with the classic <span className="italic">“Lorem ipsum dolor sit amet…”</span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  Uses the familiar opening instead of random words.
                </span>
              </span>
            </label>
          </div>

          {/* Output */}
          <div className="mt-9">
            <OutputPanel
              text={text}
              type={settings.type}
              format={settings.format}
              stats={stats}
              copied={copied}
              animationKey={`${settings.type}-${settings.format}-${settings.sentenceLength}-${settings.startWithLorem}-${count}-${nonce}`}
              reducedMotion={prefersReducedMotion}
              onCopy={handleCopy}
              onClear={() => setCleared(true)}
            />
          </div>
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
      </motion.main>

      <ActionBar
        hasText={Boolean(text)}
        copied={copied}
        onGenerate={handleGenerate}
        onCopy={handleCopy}
      />

      <Toast toast={toast} reducedMotion={prefersReducedMotion} />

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
          background: var(--color-subtle-hover);
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: var(--color-muted-foreground);
        }
      `}</style>
    </div>
  );
}

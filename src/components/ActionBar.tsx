import { Check, Copy, RefreshCw } from 'lucide-react';

interface ActionBarProps {
  hasText: boolean;
  copied: boolean;
  onGenerate: () => void;
  onCopy: () => void;
}

/**
 * Thumb-reachable actions on small screens. Hidden from md upwards, where the
 * controls and output toolbar are always in view.
 */
export function ActionBar({ hasText, copied, onGenerate, onCopy }: ActionBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 pt-3 backdrop-blur md:hidden"
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-3xl items-center gap-2">
        <button
          type="button"
          onClick={onGenerate}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-foreground px-4 py-3 text-sm font-medium text-canvas shadow-md transition hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Generate
        </button>
        <button
          type="button"
          onClick={onCopy}
          disabled={!hasText}
          aria-label={copied ? 'Copied' : 'Copy text to clipboard'}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-foreground transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          {copied ? (
            <Check size={16} aria-hidden="true" className="text-green-500" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}

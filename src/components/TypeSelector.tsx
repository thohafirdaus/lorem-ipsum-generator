import { useId, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AlignLeft, FileText, Type } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { GenType } from '../lib/lorem';

const GEN_TYPES: Array<{ id: GenType; label: string; icon: LucideIcon }> = [
  { id: 'words', label: 'Words', icon: Type },
  { id: 'sentences', label: 'Sentences', icon: AlignLeft },
  { id: 'paragraphs', label: 'Paragraphs', icon: FileText },
];

interface TypeSelectorProps {
  value: GenType;
  onChange: (value: GenType) => void;
}

export function TypeSelector({ value, onChange }: TypeSelectorProps) {
  const labelId = useId();

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    const backward = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    if (!forward && !backward && event.key !== 'Home' && event.key !== 'End') return;

    event.preventDefault();
    const currentIndex = GEN_TYPES.findIndex((item) => item.id === value);
    let nextIndex = currentIndex;

    if (forward) nextIndex = (currentIndex + 1) % GEN_TYPES.length;
    if (backward) nextIndex = (currentIndex - 1 + GEN_TYPES.length) % GEN_TYPES.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = GEN_TYPES.length - 1;

    onChange(GEN_TYPES[nextIndex].id);
    const radioButtons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="radio"]');
    radioButtons[nextIndex]?.focus();
  };

  return (
    <div className="space-y-3">
      <span
        id={labelId}
        className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground block"
      >
        Generate By
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={handleKeyDown}
        className="flex flex-col gap-2"
      >
        {GEN_TYPES.map((item) => {
          const selected = value === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
                selected
                  ? 'bg-foreground text-canvas shadow-md'
                  : 'bg-subtle hover:bg-subtle-hover text-soft'
              }`}
            >
              <item.icon size={16} aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

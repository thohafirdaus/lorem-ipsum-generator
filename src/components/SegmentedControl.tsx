import { useId } from 'react';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
  hint?: string;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  hint,
}: SegmentedControlProps<T>) {
  const hintId = useId();

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={hint ? hintId : undefined}
      className={disabled ? 'opacity-50' : undefined}
    >
      <legend className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-3">
        {label}
      </legend>
      <div className="flex rounded-xl bg-subtle p-1">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 ${
                selected
                  ? 'bg-surface text-foreground shadow-sm ring-1 ring-line'
                  : 'text-soft hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {hint && (
        <p id={hintId} className="mt-2 text-[10px] italic text-muted-foreground">
          {hint}
        </p>
      )}
    </fieldset>
  );
}

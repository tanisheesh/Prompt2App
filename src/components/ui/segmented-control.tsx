import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  title?: string;
  icon?: LucideIcon;
  /** Classes for the visible text; the accessible name always stays. */
  labelClassName?: string;
  className?: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  optionClassName?: string;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  optionClassName,
}: SegmentedControlProps<T>) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        'inline-flex h-8 min-w-0 items-center rounded-lg border border-border bg-secondary/50 p-0.5 text-xs',
        className
      )}
    >
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={option.value === value}
            aria-label={option.label}
            title={option.title}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-colors',
              option.value === value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
              optionClassName,
              option.className
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className={option.labelClassName}>{option.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

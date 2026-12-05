import type { CSSProperties } from 'react';
import { cn } from '../../lib/cn';

/**
 * One bar for one share of a whole. The figure is always written beside the bar
 * by whoever uses it, so the bar never carries a value alone. Hovering it, or
 * focusing it where `focusable` is set, shows the exact count.
 *
 * The bar starts square at the baseline and ends on a 4px corner. A hatched
 * track means there is no value yet.
 */

/** Ink for counts taken from the record. Clay for sessions from the Smart Report, as on the report itself. */
const FILL: Record<'ink' | 'focus', string> = {
  ink: 'bg-ink',
  focus: 'bg-chart-focus',
};

export function Meter({
  part,
  whole,
  detail,
  tone = 'ink',
  empty = false,
  focusable = false,
  i = 0,
  className,
}: {
  part: number;
  whole: number;
  /** The exact reading, in words. Shown on hover and read out to assistive technology. */
  detail: string;
  tone?: keyof typeof FILL;
  /** True when there is nothing to draw yet. */
  empty?: boolean;
  focusable?: boolean;
  /** Staggers the bar's entrance among its siblings. */
  i?: number;
  className?: string;
}) {
  const share = whole > 0 ? Math.max(0, Math.min(1, part / whole)) : 0;
  return (
    <span
      className={cn('group relative block rounded-[3px]', className)}
      role="img"
      aria-label={detail}
      tabIndex={focusable ? 0 : undefined}
      data-testid="meter"
    >
      <span className={cn('block h-2.5 overflow-hidden rounded-[3px]', empty ? 'hatch' : 'bg-surface')}>
        {!empty && share > 0 && (
          <span
            className={cn('origin-bar block h-full min-w-[4px] rounded-r-[4px]', FILL[tone])}
            style={{ width: `${share * 100}%`, '--i': i } as CSSProperties}
          />
        )}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-full left-0 z-10 mb-2 hidden w-max max-w-[260px] rounded-md bg-ink px-2.5 py-1.5 text-[12.5px] leading-snug text-canvas shadow-lift',
          'group-hover:block group-focus-visible:block',
        )}
      >
        {detail}
      </span>
    </span>
  );
}

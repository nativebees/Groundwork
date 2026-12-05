import type { CSSProperties } from 'react';
import { STAGES } from '../../fixtures/portfolio';
import { cn } from '../../lib/cn';

/**
 * Where a program stands on the six stages. Stages behind it are filled, the one
 * it is at carries the clay marker, and the rest are open. The stage is always
 * written out beside the track as well, so nothing is read from colour alone.
 */

const SLOT = 'flex h-4 w-4 shrink-0 items-center justify-center';

function Peg({ state, i }: { state: 'done' | 'here' | 'ahead'; i: number }) {
  return (
    <span className={SLOT}>
      <span
        className={cn(
          'peg-land block rounded-full',
          state === 'done' && 'h-2.5 w-2.5 bg-ink',
          state === 'here' && 'h-3.5 w-3.5 bg-terracotta shadow-[0_0_0_2px_var(--color-paper),0_0_0_5px_rgb(217_119_87_/_0.22)]',
          state === 'ahead' && 'h-2.5 w-2.5 border-[1.5px] border-control bg-paper',
        )}
        style={{ '--i': i } as CSSProperties}
      />
    </span>
  );
}

export function StageTrack({ stageIndex, className }: { stageIndex: number | null; className?: string }) {
  return (
    <span className={cn('flex items-center', className)} aria-hidden="true" data-testid="stage-track" data-stage={stageIndex ?? 'none'}>
      {STAGES.map((stage, i) => {
        const state = stageIndex === null || i > stageIndex ? 'ahead' : i === stageIndex ? 'here' : 'done';
        const reached = stageIndex !== null && i < stageIndex;
        return (
          <span key={stage.id} className="flex flex-1 items-center last:flex-none">
            <Peg state={state} i={i} />
            {i < STAGES.length - 1 && (
              <span className="mx-0.5 block h-[2px] flex-1 overflow-hidden rounded-full bg-rule-strong">
                {reached && <span className="origin-bar block h-full bg-ink" style={{ '--i': i } as CSSProperties} />}
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/**
 * The six stage names, set out on the same grid as the track so each sits centred
 * over its peg. The first and last names reach a few pixels past the track, so
 * leave room beside it.
 */
export function StageLabels({ className, current }: { className?: string; current?: number | null }) {
  return (
    <span className={cn('flex items-center', className)} aria-hidden="true">
      {STAGES.map((stage, i) => (
        <span key={stage.id} className="flex flex-1 items-center last:flex-none">
          <span className={cn(SLOT, 'relative')}>
            <span
              className={cn(
                'absolute left-1/2 -translate-x-1/2 text-[11.5px] leading-none whitespace-nowrap',
                current === i ? 'font-semibold text-ink' : 'text-ink-2',
              )}
            >
              {stage.label}
            </span>
          </span>
          {i < STAGES.length - 1 && <span className="mx-0.5 block flex-1" />}
        </span>
      ))}
    </span>
  );
}

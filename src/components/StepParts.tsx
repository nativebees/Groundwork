import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GROUND_RULES } from '../fixtures/company';
import { STEPS, hrefFor, type ViewId } from '../lib/router';
import type { StepId } from '../types';
import { LinkButton } from './ui/primitives';

/** The top of every step: where you are, what to do and the ground rule the step applies. */
export function StepHeader({ stepId, title, children }: { stepId: StepId; title: string; children: ReactNode }) {
  const step = STEPS.find((s) => s.id === stepId)!;
  const rule = GROUND_RULES.find((r) => r.stepId === stepId)!;
  return (
    <header>
      <p className="eyebrow flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
        Step {step.step} of {STEPS.length}, {step.label}
      </p>
      <h1 className="font-display mt-3 max-w-[20ch] text-[38px] leading-[1.06] tracking-[-0.02em] sm:text-[52px]">{title}</h1>
      <p className="mt-4 max-w-[62ch] text-[16.5px] leading-relaxed text-ink-2">{children}</p>
      <p
        className="mt-5 inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-full border border-rule-strong bg-paper px-3.5 py-1.5 text-[13px]"
        data-testid="step-rule"
      >
        <span className="font-semibold">Ground rule {rule.number}</span>
        <span className="text-ink-2">{rule.title}</span>
      </p>
    </header>
  );
}

/** Back and forward between steps. The forward button appears once the step's choice is made. */
export function StepNav({ back, next, nextLabel, testId }: { back: ViewId; next?: ViewId; nextLabel?: string; testId?: string }) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
      <LinkButton href={hrefFor(back)} variant="ghost" icon={<ArrowLeft size={15} aria-hidden="true" />}>
        Back
      </LinkButton>
      {next && nextLabel && (
        <LinkButton href={hrefFor(next)} variant="accent" size="lg" iconAfter={<ArrowRight size={16} aria-hidden="true" />} testId={testId}>
          {nextLabel}
        </LinkButton>
      )}
    </div>
  );
}

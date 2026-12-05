import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CircleAlert, CircleCheck, CircleDashed } from 'lucide-react';
import { GROUND_RULES } from '../fixtures/company';
import { cn } from '../lib/cn';
import { STEPS, hrefFor, type ViewId } from '../lib/router';
import type { GroundRule, RuleStatus, StepId } from '../types';
import { LinkButton } from './ui/primitives';

const RULE_STATUS: Record<RuleStatus, { icon: ReactNode; word: string; className: string }> = {
  kept: { icon: <CircleCheck size={14} aria-hidden="true" />, word: 'Kept in the record', className: 'text-sage-deep' },
  broken: { icon: <CircleAlert size={14} aria-hidden="true" />, word: 'Broken in the record', className: 'text-terracotta-deep' },
  open: { icon: <CircleDashed size={14} aria-hidden="true" />, word: 'Still open in the record', className: 'text-ink-2' },
};

function Header({
  eyebrow,
  title,
  rule,
  status,
  children,
}: {
  eyebrow: string;
  title: string;
  rule: GroundRule;
  status?: RuleStatus;
  children: ReactNode;
}) {
  const standing = status ? RULE_STATUS[status] : null;
  return (
    <header>
      <p className="eyebrow flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1 className="font-display mt-3 max-w-[20ch] text-[38px] leading-[1.06] tracking-[-0.02em] sm:text-[52px]">{title}</h1>
      <p className="mt-4 max-w-[62ch] text-[16.5px] leading-relaxed text-ink-2">{children}</p>
      <p
        className="mt-5 inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-2xl border border-rule-strong bg-paper px-3.5 py-1.5 text-[13px] sm:rounded-full"
        data-testid="step-rule"
        data-status={status}
      >
        <span className="font-semibold">Ground rule {rule.number}</span>
        <span className="text-ink-2">{rule.title}</span>
        {standing && (
          <span className={cn('inline-flex items-center gap-1 self-center font-semibold', standing.className)}>
            {standing.icon}
            {standing.word}
          </span>
        )}
      </p>
    </header>
  );
}

/** The top of every step: where you are, what to do and the ground rule the step applies. */
export function StepHeader({ stepId, title, children }: { stepId: StepId; title: string; children: ReactNode }) {
  const step = STEPS.find((s) => s.id === stepId)!;
  const rule = GROUND_RULES.find((r) => r.stepId === stepId)!;
  return (
    <Header eyebrow={`Step ${step.step} of ${STEPS.length}, ${step.label}`} title={title} rule={rule}>
      {children}
    </Header>
  );
}

/**
 * The top of a view that follows the decision. It names the ground rule the view
 * leans on and says how that rule stands in the visitor's own record.
 */
export function ViewHeader({
  eyebrow,
  title,
  ruleNumber,
  status,
  children,
}: {
  eyebrow: string;
  title: string;
  ruleNumber: number;
  status: RuleStatus;
  children: ReactNode;
}) {
  const rule = GROUND_RULES.find((r) => r.number === ruleNumber)!;
  return (
    <Header eyebrow={eyebrow} title={title} rule={rule} status={status}>
      {children}
    </Header>
  );
}

/** Back and forward between views. The forward button appears once the view's choice is made. */
export function StepNav({
  back,
  backLabel = 'Back',
  next,
  nextLabel,
  testId,
}: {
  back: ViewId;
  backLabel?: string;
  next?: ViewId;
  nextLabel?: string;
  testId?: string;
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
      <LinkButton href={hrefFor(back)} variant="ghost" icon={<ArrowLeft size={15} aria-hidden="true" />}>
        {backLabel}
      </LinkButton>
      {next && nextLabel && (
        <LinkButton href={hrefFor(next)} variant="accent" size="lg" iconAfter={<ArrowRight size={16} aria-hidden="true" />} testId={testId}>
          {nextLabel}
        </LinkButton>
      )}
    </div>
  );
}

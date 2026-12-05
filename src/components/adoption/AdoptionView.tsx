import { useState, type CSSProperties } from 'react';
import { CircleAlert, CircleCheck, CircleDashed, FileText } from 'lucide-react';
import { FIRST_WEEK, LEFT_OUT_OF_MESSAGES, MOMENTS } from '../../fixtures/adoption';
import { DECIDER } from '../../fixtures/company';
import { cn } from '../../lib/cn';
import { downloadText } from '../../lib/download';
import { formatDate, formatDayMonth, formatWeekday } from '../../lib/format';
import { adoptionFileName, adoptionMarkdown, audienceRows, planBasis, type PlanFit } from '../../rules/adoption';
import { checkRules } from '../../rules/record';
import { useStore } from '../../state/store';
import type { AudienceId, Moment } from '../../types';
import { useGuideDock } from '../GuideDock';
import { StepNav, ViewHeader } from '../StepParts';
import { useFeedback } from '../ui/feedback';
import { Button, Tag } from '../ui/primitives';

/**
 * Stage 5. What happens between the decision and the day the shared workflow is
 * live: who is told, by whom, in which order and in what words. The plan is fixed
 * text that follows the choices which keep their ground rules, and it says so when
 * the visitor's own record chose differently.
 */

const AUDIENCES = audienceRows();
const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];

const FIT: Record<PlanFit, { icon: typeof CircleCheck; className: string }> = {
  matches: { icon: CircleCheck, className: 'text-sage-deep' },
  open: { icon: CircleDashed, className: 'text-ink-2' },
  differs: { icon: CircleAlert, className: 'text-terracotta-deep' },
};

const PEG_SLOT = 'flex h-4 w-4 shrink-0 items-center justify-center';

/** A peg's shape says what kind of day it is. The label beside it says the same in words. */
function pegClass(kind: Moment['kind'], active: boolean): string {
  if (active) return 'h-3.5 w-3.5 bg-terracotta shadow-[0_0_0_2px_var(--color-canvas),0_0_0_5px_rgb(217_119_87_/_0.22)]';
  if (kind === 'told') return 'h-2.5 w-2.5 border-[1.5px] border-ink-2 bg-canvas';
  if (kind === 'check') return 'h-3 w-3 border-[1.5px] border-dashed border-control bg-canvas';
  return 'h-3 w-3 bg-ink';
}

/** The dated points of the plan on one line. Evenly spaced, so read the dates and not the distances. */
function Timeline({ activeId }: { activeId: string }) {
  return (
    <ol className="flex flex-col lg:flex-row" data-testid="timeline">
      {MOMENTS.map((moment, i) => {
        const active = moment.id === activeId;
        const last = i === MOMENTS.length - 1;
        const newYear = i === 0 || moment.date.slice(0, 4) !== MOMENTS[i - 1].date.slice(0, 4);
        return (
          <li
            key={moment.id}
            className={cn('flex gap-3 lg:flex-col lg:gap-0', last ? 'lg:w-[104px] lg:flex-none' : 'lg:flex-1')}
            data-testid={`moment-${moment.id}`}
            data-active={active}
            data-kind={moment.kind}
          >
            <span className="flex flex-col items-center lg:flex-row" aria-hidden="true">
              <span className={PEG_SLOT}>
                <span
                  className={cn(
                    'peg-land block rounded-full transition-[background-color,box-shadow] duration-300',
                    pegClass(moment.kind, active),
                  )}
                  style={{ '--i': i } as CSSProperties}
                />
              </span>
              {!last && <span className="my-0.5 w-[2px] flex-1 rounded-full bg-rule-strong lg:mx-0.5 lg:my-0 lg:h-[2px] lg:w-auto" />}
            </span>
            <span className="pb-4 lg:pt-2.5 lg:pr-3 lg:pb-0">
              <span className={cn('tabular block text-[13.5px] leading-tight font-semibold', active && 'text-terracotta-deep')}>
                {newYear ? formatDate(moment.date) : formatDayMonth(moment.date)}
              </span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-2">{moment.label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function AdoptionView() {
  const { state } = useStore();
  const { toast, announce } = useFeedback();
  const dock = useGuideDock();
  const [selectedId, setSelectedId] = useState<AudienceId>(AUDIENCES[0].id);
  const audience = AUDIENCES.find((a) => a.id === selectedId) ?? AUDIENCES[0];
  const basis = planBasis(state);
  const BasisIcon = FIT[basis.fit].icon;
  const ruleStatus = checkRules(state).find((check) => check.rule.number === 4)!.status;

  const download = () => {
    const at = new Date().toISOString();
    downloadText(adoptionFileName(at), adoptionMarkdown(at), 'text/markdown');
    toast({ message: 'Adoption plan downloaded. Nothing was sent anywhere.' });
    announce('Adoption plan downloaded as Markdown.');
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-10 pb-28 sm:px-6 sm:pt-14" data-testid="adoption">
      <ViewHeader eyebrow="Stage 5 of 6, Adopt" title="Help three teams take it up." ruleNumber={4} status={ruleStatus}>
        A decision changes nothing until the people it affects have heard it and know what to do next. This plan is written before{' '}
        {formatDate(DECIDER.date)}, so the first conversation is ready the day {DECIDER.name.split(' ')[0]} decides.
      </ViewHeader>

      <p className="mt-4 flex max-w-[78ch] items-start gap-2 text-[14px] leading-snug" data-testid="plan-basis" data-fit={basis.fit}>
        <BasisIcon size={16} className={cn('mt-[2px] shrink-0', FIT[basis.fit].className)} aria-hidden="true" />
        <span>{basis.note}</span>
      </p>

      <section className="mt-12" aria-labelledby="dates-title">
        <h2 id="dates-title" className="font-display text-[26px] sm:text-[30px]">
          From the decision to the last check.
        </h2>
        <div className="mt-6">
          <Timeline activeId={audience.momentId} />
        </div>
      </section>

      <section className="mt-14" aria-labelledby="audiences-title">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 id="audiences-title" className="font-display text-[26px] sm:text-[30px]">
            Who hears what, in this order.
          </h2>
          <p className="text-[13px] text-ink-2">Every message is a draft. Nobody has received one.</p>
        </div>

        <div className="mt-6 grid items-start gap-x-8 gap-y-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <ol className="flex flex-col gap-2" aria-label="The five groups, in the order they are told. Choose one to read its plan.">
            {AUDIENCES.map((item) => {
              const on = item.id === audience.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSelectedId(item.id);
                      announce(`Showing the plan for ${item.label}.`);
                    }}
                    data-testid={`audience-${item.id}`}
                    className={cn(
                      'flex w-full items-center gap-3.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150',
                      on
                        ? 'border-terracotta bg-terracotta-wash shadow-[inset_3px_0_0_var(--color-terracotta)]'
                        : 'border-rule-strong bg-paper hover:border-control',
                    )}
                  >
                    <span className="font-display w-4 text-center text-[22px] leading-none text-terracotta-deep" aria-hidden="true">
                      {item.order}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] leading-snug font-semibold">{item.label}</span>
                      <span className="tabular block text-[12.5px] text-ink-2">
                        {formatWeekday(item.moment.date)} {formatDayMonth(item.moment.date)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <article
            key={audience.id}
            className="animate-rise rounded-[18px] border border-rule-strong bg-paper px-5 py-5 shadow-float sm:px-7 sm:py-6"
            aria-labelledby="audience-title"
            data-testid="audience-panel"
          >
            <p className="text-[12.5px] text-ink-2">
              {ORDINAL[audience.order - 1]} to hear, of {AUDIENCES.length}
            </p>
            <h3 id="audience-title" className="font-display mt-1 text-[26px] leading-tight sm:text-[30px]">
              {audience.label}
            </h3>
            <p className="mt-1 text-[14.5px] text-ink-2">{audience.who}</p>

            <dl className="mt-5 grid gap-x-10 border-t border-rule sm:grid-cols-2">
              {[
                { term: 'Hears it from', body: `${audience.hearsFrom}. ${audience.how}` },
                { term: 'When', body: `${formatWeekday(audience.moment.date)} ${formatDate(audience.moment.date)}` },
                { term: 'What changes', body: audience.changes },
                { term: 'What stays', body: audience.stays },
              ].map((row) => (
                <div key={row.term} className="border-b border-rule py-3">
                  <dt className="text-[12.5px] font-semibold text-ink-2">{row.term}</dt>
                  <dd className="mt-0.5 text-[14.5px] leading-snug">{row.body}</dd>
                </div>
              ))}
              <div className="border-b border-rule py-3 sm:col-span-2">
                <dt className="text-[12.5px] font-semibold text-ink-2">What is asked of them</dt>
                <dd className="mt-0.5 max-w-[70ch] text-[14.5px] leading-snug">{audience.ask}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl bg-surface-soft px-5 py-4" data-testid="audience-message">
              <p className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-ink-2">What they are told, from {audience.message.from}</span>
                <Tag tone="ochre">Draft, not sent</Tag>
              </p>
              {audience.message.lines.map((line) => (
                <p key={line} className="font-display mt-2.5 max-w-[62ch] text-[17px] leading-[1.45]">
                  {line}
                </p>
              ))}
            </div>

            <div className="mt-5">
              <p className="text-[12.5px] font-semibold text-ink-2">The question to expect</p>
              <p className="font-display mt-1 text-[20px] leading-snug">“{audience.question.asks}”</p>
              <p className="mt-1.5 max-w-[70ch] text-[14.5px] leading-relaxed">{audience.question.answer}</p>
            </div>
          </article>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="first-week-title">
        <h2 id="first-week-title" className="font-display max-w-[26ch] text-[26px] sm:text-[30px]">
          A team’s first week on the shared workflow.
        </h2>
        <ol className="mt-6 grid border-t border-rule-strong md:grid-cols-4" data-testid="first-week">
          {FIRST_WEEK.map((step) => (
            <li key={step.id} className="border-b border-rule px-1 py-5 md:border-r md:border-b-0 md:px-4 md:first:pl-1 md:last:border-r-0">
              <p className="font-display text-[22px] leading-none">{step.when}</p>
              <p className="mt-2.5 text-[14.5px] leading-snug">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]" aria-labelledby="left-out-title">
        <div>
          <h2 id="left-out-title" className="font-display max-w-[14ch] text-[26px] sm:text-[30px]">
            Left out of every message.
          </h2>
          <button
            type="button"
            className="mt-3 text-left text-[14px] font-semibold text-terracotta-deep underline underline-offset-4 hover:text-ink"
            onClick={() => dock.ask('usage-tracked')}
            data-testid="ask-usage-tracked"
          >
            What do you say when someone asks if they are being watched?
          </button>
        </div>
        <dl data-testid="left-out">
          {LEFT_OUT_OF_MESSAGES.map((item) => (
            <div
              key={item.id}
              className="grid gap-x-8 gap-y-0.5 border-t border-rule py-3.5 first:border-t-0 first:pt-0 sm:grid-cols-[200px_minmax(0,1fr)]"
            >
              <dt className="text-[15px] font-semibold">{item.what}</dt>
              <dd className="max-w-[58ch] text-[14.5px] leading-snug text-ink-2">{item.why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule-strong pt-6">
        <Button
          variant="primary"
          size="lg"
          icon={<FileText size={15} aria-hidden="true" />}
          onClick={download}
          data-testid="export-adoption"
        >
          Download the plan (.md)
        </Button>
        <p className="text-[12.5px] leading-snug text-ink-2">A local file. Nothing is sent, published or shared with anyone.</p>
      </div>

      <StepNav back="record" backLabel="Back to the record" next="measures" nextLabel="See the measures" testId="next-measures" />
    </div>
  );
}
